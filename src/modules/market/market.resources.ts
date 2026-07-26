import { ResourceDecorator as Resource, ExecutionContext } from '@nitrostack/core';
import { MarketService } from './market.service.js';

export class MarketResources {
  constructor(private readonly marketService: MarketService) {}

  @Resource({
    uri: 'portfolio://holdings/{user_id}',
    name: 'Current Holdings',
    description: 'Current holdings pulled from Neo4j (source of truth for query scoping)',
    mimeType: 'application/json'
  })
  async getHoldingsResource(ctx: ExecutionContext & { params: { user_id: string } }) {
    return this.marketService.getHoldings(ctx.params.user_id);
  }

  @Resource({
    uri: 'portfolio://watchlist/{user_id}',
    name: 'User Watchlist',
    description: "User's explicit watchlist",
    mimeType: 'application/json'
  })
  async getWatchlistResource(ctx: ExecutionContext & { params: { user_id: string } }) {
    return this.marketService.getWatchlist(ctx.params.user_id);
  }

  @Resource({
    uri: 'market://quote/{symbol}',
    name: 'Latest Quote',
    description: 'Cached latest quote (populated only for holdings/watchlist symbols)',
    mimeType: 'application/json'
  })
  async getQuoteResource(ctx: ExecutionContext & { params: { symbol: string } }) {
    return this.marketService.getQuote(ctx.params.symbol);
  }

  @Resource({
    uri: 'market://mf_nav/{scheme_code}',
    name: 'Latest NAV',
    description: 'Cached latest NAV for a held scheme',
    mimeType: 'application/json'
  })
  async getNavResource(ctx: ExecutionContext & { params: { scheme_code: string } }) {
    return this.marketService.getNav(ctx.params.scheme_code);
  }

  @Resource({
    uri: 'draft://order/{draft_id}',
    name: 'Draft Order',
    description: 'Pending/approved/rejected draft order payload',
    mimeType: 'application/json'
  })
  async getDraftResource(ctx: ExecutionContext & { params: { draft_id: string } }) {
    return this.marketService.getDraftStatus(ctx.params.draft_id);
  }

  @Resource({
    uri: 'wealth_path://current/{user_id}',
    name: 'Wealth Path Current',
    description: 'The active Safe/Balanced/Aggressive trajectory snapshot',
    mimeType: 'application/json'
  })
  async getWealthPathResource(ctx: ExecutionContext & { params: { user_id: string } }) {
    return this.marketService.getWealthPath(ctx.params.user_id);
  }
}
