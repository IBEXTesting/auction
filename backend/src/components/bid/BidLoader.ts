import { ComponentLoader } from "@ibex-tudelft/ibex-core";
import type { ComponentConfiguration, ComponentDependencies, GameEmitter, MessageHandler, ValidateFn } from "@ibex-tudelft/ibex-core";
import { BidRuntime } from "./BidRuntime";
import { SubmitBidHandler } from "./SubmitBidHandler";

export class BidLoader extends ComponentLoader<ComponentConfiguration, BidRuntime> {
  readonly dependencies: string[] = [];

  protected create(_config: ComponentConfiguration, componentName?: string): BidRuntime {
    return new BidRuntime(componentName);
  }

  getHandlers(_deps: ComponentDependencies, runtime: BidRuntime, emitter: GameEmitter, validate: ValidateFn): MessageHandler[] {
    return [new SubmitBidHandler(runtime, emitter, validate)];
  }
}
