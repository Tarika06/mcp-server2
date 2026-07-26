import { Injectable } from '@nitrostack/core';

@Injectable()
export class MarketService {
  private userHoldings = new Map<string, any[]>();
  private userWatchlists = new Map<string, string[]>();
  private mockQuotes = new Map<string, any>();
  private mockNavs = new Map<string, any>();
  private drafts = new Map<string, any>();
  private wealthPaths = new Map<string, any>();

  constructor() {
    this.seedMockData();
  }

  private seedMockData() {
    this.userHoldings.set('user_123', [
      { symbol: 'AAPL', asset_class: 'EQUITY', quantity: 50, avg_price: 150.0 },
      { symbol: 'MSFT', asset_class: 'EQUITY', quantity: 30, avg_price: 280.0 },
      { scheme_code: 'MF12345', asset_class: 'MUTUAL_FUND', quantity: 1000, avg_nav: 50.0 }
    ]);
    
    this.userWatchlists.set('user_123', ['TSLA', 'GOOGL']);
    
    this.mockQuotes.set('AAPL', { symbol: 'AAPL', price: 175.50, change: 1.2 });
    this.mockQuotes.set('MSFT', { symbol: 'MSFT', price: 310.20, change: -0.5 });
    this.mockQuotes.set('TSLA', { symbol: 'TSLA', price: 215.00, change: 2.1 });
    this.mockQuotes.set('GOOGL', { symbol: 'GOOGL', price: 140.00, change: 0.8 });

    this.mockNavs.set('MF12345', { scheme_code: 'MF12345', nav: 55.20, date: new Date().toISOString() });
    
    this.wealthPaths.set('user_123', {
      trajectory: 'Aggressive',
      equity_percentage: 80,
      debt_percentage: 20
    });
  }

  getHoldings(userId: string) {
    return this.userHoldings.get(userId) || [];
  }

  getWatchlist(userId: string) {
    return this.userWatchlists.get(userId) || [];
  }
  
  addToWatchlist(userId: string, symbol: string) {
    const list = this.getWatchlist(userId);
    if (!list.includes(symbol)) {
      list.push(symbol);
      this.userWatchlists.set(userId, list);
    }
    return list;
  }

  removeFromWatchlist(userId: string, symbol: string) {
    let list = this.getWatchlist(userId);
    list = list.filter(s => s !== symbol);
    this.userWatchlists.set(userId, list);
    return list;
  }

  getQuote(symbol: string) {
    return this.mockQuotes.get(symbol) || { symbol, error: 'Quote not available in mock data' };
  }
  
  getNav(schemeCode: string) {
    return this.mockNavs.get(schemeCode) || { scheme_code: schemeCode, error: 'NAV not available in mock data' };
  }
  
  createDraft(userId: string, payload: any) {
    const draftId = `draft_${Math.random().toString(36).substr(2, 9)}`;
    const draft = { id: draftId, userId, status: 'PENDING', ...payload };
    this.drafts.set(draftId, draft);
    return draft;
  }
  
  getDraftStatus(draftId: string) {
    return this.drafts.get(draftId) || { error: 'Draft not found' };
  }
  
  getWealthPath(userId: string) {
    return this.wealthPaths.get(userId) || { error: 'Wealth path not configured' };
  }
}
