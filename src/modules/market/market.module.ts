import { Module } from '@nitrostack/core';
import { MarketService } from './market.service.js';
import { MarketTools } from './market.tools.js';
import { MarketResources } from './market.resources.js';
import { MarketPrompts } from './market.prompts.js';

@Module({
  name: 'market',
  description: 'Real-Time Market MCP - Handles mocked real-time market data, watchlists, and order drafts',
  providers: [
    MarketService
  ],
  controllers: [
    MarketTools,
    MarketResources,
    MarketPrompts
  ]
})
export class MarketModule {}
