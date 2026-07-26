import { PromptDecorator as Prompt, ExecutionContext } from '@nitrostack/core';

export class MarketPrompts {
  @Prompt({
    name: 'assess_market_shock_impact',
    description: 'Given a market event and the user\'s holdings, produces a plain-English impact assessment and recommends whether recalibration is warranted.',
    arguments: [
      { name: 'event_summary', description: 'Summary of the market event', required: true },
      { name: 'user_holdings', description: "JSON array of the user's actual positions", required: true },
      { name: 'risk_tolerance', description: "From graph profile: LOW | MEDIUM | HIGH", required: false }
    ]
  })
  async getAssessMarketShockImpactPrompt(args: any, ctx: ExecutionContext) {
    return {
      messages: [
        {
          role: 'user',
          content: `Assess the impact of this market event:\n\nEvent: ${args.event_summary}\n\nUser Holdings: ${args.user_holdings}\n\nRisk Tolerance: ${args.risk_tolerance || 'UNKNOWN'}\n\nProvide a plain-English assessment and indicate if recalibration is recommended.`
        }
      ]
    };
  }

  @Prompt({
    name: 'recommend_recalibration',
    description: 'Proposes an updated allocation across the Safe/Balanced/Aggressive wealth paths given a triggering event and current holdings.',
    arguments: [
      { name: 'user_id', description: 'User identifier', required: true },
      { name: 'trigger_reason', description: "e.g. 'market_shock', 'life_event', 'goal_change'", required: true }
    ]
  })
  async getRecommendRecalibrationPrompt(args: any, ctx: ExecutionContext) {
    return {
      messages: [
        {
          role: 'user',
          content: `Propose an updated portfolio allocation for User ${args.user_id}. Trigger reason: ${args.trigger_reason}. Recommend whether they should shift towards Safe, Balanced, or Aggressive.`
        }
      ]
    };
  }

  @Prompt({
    name: 'explain_price_movement',
    description: 'Generates a short, non-jargon explanation of why a held symbol/fund moved, for a push notification.',
    arguments: [
      { name: 'symbol_or_scheme_code', description: 'Symbol or MF scheme code', required: true },
      { name: 'percent_change', description: 'Percentage change', required: true },
      { name: 'news_context', description: "Optional short news snippet driving the move", required: false }
    ]
  })
  async getExplainPriceMovementPrompt(args: any, ctx: ExecutionContext) {
    return {
      messages: [
        {
          role: 'user',
          content: `Write a short, simple push notification explaining why ${args.symbol_or_scheme_code} moved ${args.percent_change}%. Context: ${args.news_context || 'No specific news provided.'}`
        }
      ]
    };
  }

  @Prompt({
    name: 'generate_draft_rationale',
    description: 'Writes the plain-English rationale text shown to the user in the biometric/OTP approval push notification for a draft order.',
    arguments: [
      { name: 'action', description: 'BUY or SELL action', required: true },
      { name: 'symbol_or_scheme_code', description: 'Symbol or MF scheme code', required: true },
      { name: 'trigger_reason', description: 'Reason for triggering the draft order', required: true }
    ]
  })
  async getGenerateDraftRationalePrompt(args: any, ctx: ExecutionContext) {
    return {
      messages: [
        {
          role: 'user',
          content: `Write a 1-sentence rationale for why we are recommending to ${args.action} ${args.symbol_or_scheme_code}. Reason: ${args.trigger_reason}. Make it clear and reassuring.`
        }
      ]
    };
  }
}
