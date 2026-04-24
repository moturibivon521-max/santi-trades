/**
 * Deriv WebSocket Client for real-time tick data.
 */

export interface Tick {
  epoch: number;
  quote: number;
  lastDigit: number;
  uid: string;
}

type OnTickCallback = (tick: Tick) => void;

class DerivClient {
  private ws: WebSocket | null = null;
  private subscribers: OnTickCallback[] = [];
  private appId: string = '1089'; // Default public app_id
  private symbol: string = 'R_100';

  constructor(symbol = 'R_100') {
    this.symbol = symbol;
  }

  connect() {
    if (this.ws) return;

    this.ws = new WebSocket(`wss://ws.binaryws.com/websockets/v3?app_id=${this.appId}`);

    this.ws.onopen = () => {
      console.log('Connected to Deriv WebSocket');
      this.subscribe();
    };

    this.ws.onmessage = (msg) => {
      const data = JSON.parse(msg.data);
      if (data.tick) {
        const quoteString = data.tick.quote.toString();
        const lastDigit = parseInt(quoteString.charAt(quoteString.length - 1));
        const tick: Tick = {
          epoch: data.tick.epoch,
          quote: data.tick.quote,
          lastDigit: isNaN(lastDigit) ? 0 : lastDigit,
          uid: `${data.tick.epoch}-${Math.random().toString(36).substring(2, 9)}`
        };
        this.subscribers.forEach(cb => cb(tick));
      }
    };

    this.ws.onclose = () => {
      console.log('Deriv WebSocket closed, reconnecting...');
      this.ws = null;
      setTimeout(() => this.connect(), 5000);
    };
  }

  private subscribe() {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        ticks: this.symbol,
        subscribe: 1
      }));
    }
  }

  onTick(callback: OnTickCallback) {
    this.subscribers.push(callback);
    return () => {
      this.subscribers = this.subscribers.filter(cb => cb !== callback);
    };
  }

  setSymbol(symbol: string) {
    if (this.symbol === symbol) return;
    
    // Unsubscribe from old
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ forget_all: 'ticks' }));
    }
    
    this.symbol = symbol;
    this.subscribe();
  }
}

export const derivClient = new DerivClient();
