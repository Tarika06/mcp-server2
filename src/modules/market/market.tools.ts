import { ControllerDecorator as Controller, ToolDecorator as Tool, z, ExecutionContext } from '@nitrostack/core';
import { MarketService } from './market.service.js';

@Controller('market')
export class MarketTools {
  constructor(private readonly marketService: MarketService) {}

  @Tool({
    name: 'get_user_holdings',
    description: "Reads the user's current portfolio node from the Neo4j graph — the ONLY source of truth for which symbols/funds this server should ever query externally.",
    inputSchema: z.object({
      user_id: z.string(),
      asset_class: z.enum(['EQUITY', 'MUTUAL_FUND', 'ETF', 'ALL']).default('ALL'),
    })
  })
  async getUserHoldings(input: { user_id: string, asset_class: string }, ctx: ExecutionContext) {
    const holdings = this.marketService.getHoldings(input.user_id);
    if (input.asset_class !== 'ALL') {
      return holdings.filter(h => h.asset_class === input.asset_class);
    }
    return holdings;
  }

  @Tool({
    name: 'get_quote_for_symbols',
    description: "Fetches real-time price data via yfinance ONLY for symbols pre-confirmed as part of the user's holdings or explicit watchlist. Rejects requests for symbols not in that set.",
    inputSchema: z.object({
      user_id: z.string(),
      symbols: z.array(z.string()).describe("Must be a subset of the user's known holdings/watchlist")
    })
  })
  async getQuoteForSymbols(input: { user_id: string, symbols: string[] }, ctx: ExecutionContext) {
    const holdings = this.marketService.getHoldings(input.user_id).map(h => h.symbol).filter(Boolean);
    const watchlist = this.marketService.getWatchlist(input.user_id);
    const allowed = new Set([...holdings, ...watchlist]);
    
    const results = [];
    for (const sym of input.symbols) {
      if (allowed.has(sym)) {
        results.push(this.marketService.getQuote(sym));
      } else {
        results.push({ symbol: sym, error: 'Unauthorized: Symbol not in user holdings or watchlist' });
      }
    }
    return results;
  }

  @Tool({
    name: 'get_mutual_fund_nav',
    description: "Fetches latest NAV via MFapi.in for mutual fund scheme codes the user actually holds.",
    inputSchema: z.object({
      user_id: z.string(),
      scheme_codes: z.array(z.string())
    })
  })
  async getMutualFundNav(input: { user_id: string, scheme_codes: string[] }, ctx: ExecutionContext) {
    return input.scheme_codes.map(code => this.marketService.getNav(code));
  }

  @Tool({
    name: 'check_market_shock_relevance',
    description: "Given a broad market/news event, checks it only against the user's actual holdings to determine if a recalibration alert should fire. Avoids irrelevant noise.",
    inputSchema: z.object({
      user_id: z.string(),
      event_summary: z.string(),
      affected_sectors_or_symbols: z.array(z.string())
    })
  })
  async checkMarketShockRelevance(input: { user_id: string, event_summary: string, affected_sectors_or_symbols: string[] }, ctx: ExecutionContext) {
    const holdings = this.marketService.getHoldings(input.user_id);
    const affected = holdings.filter(h => input.affected_sectors_or_symbols.includes(h.symbol));
    return {
      is_relevant: affected.length > 0,
      affected_holdings: affected,
      recommendation: affected.length > 0 ? 'Trigger recalibration alert' : 'Ignore event (no exposure)'
    };
  }

  @Tool({
    name: 'manage_watchlist',
    description: "Adds or removes a symbol from the user's personal watchlist node, which gates what get_quote_for_symbols is allowed to fetch.",
    inputSchema: z.object({
      user_id: z.string(),
      action: z.enum(['ADD', 'REMOVE']),
      symbol: z.string()
    })
  })
  async manageWatchlist(input: { user_id: string, action: 'ADD' | 'REMOVE', symbol: string }, ctx: ExecutionContext) {
    if (input.action === 'ADD') {
      return { watchlist: this.marketService.addToWatchlist(input.user_id, input.symbol) };
    } else {
      return { watchlist: this.marketService.removeFromWatchlist(input.user_id, input.symbol) };
    }
  }

  @Tool({
    name: 'draft_order_payload',
    description: "Generates a DRAFT buy/sell order (stock or MF) based on wealth-path recalibration logic. Does NOT execute. Requires downstream 1-click biometric/OTP confirmation before any broker API call.",
    inputSchema: z.object({
      user_id: z.string(),
      symbol_or_scheme_code: z.string(),
      action: z.enum(['BUY', 'SELL']),
      quantity_or_amount: z.number(),
      order_type: z.enum(['MARKET', 'LIMIT', 'SIP']),
      rationale: z.string().describe("Plain-English reason, shown to user in the approval push notification")
    })
  })
  async draftOrderPayload(input: any, ctx: ExecutionContext) {
    return this.marketService.createDraft(input.user_id, input);
  }

  @Tool({
    name: 'get_draft_status',
    description: "Checks whether a previously generated draft payload has been approved, rejected, or is pending user action.",
    inputSchema: z.object({
      draft_id: z.string()
    })
  })
  async getDraftStatus(input: { draft_id: string }, ctx: ExecutionContext) {
    return this.marketService.getDraftStatus(input.draft_id);
  }
}
