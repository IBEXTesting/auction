"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BidLoader = void 0;
const ibex_core_1 = require("@ibex-tudelft/ibex-core");
const BidRuntime_1 = require("./BidRuntime");
const SubmitBidHandler_1 = require("./SubmitBidHandler");
class BidLoader extends ibex_core_1.ComponentLoader {
    constructor() {
        super(...arguments);
        this.dependencies = [];
    }
    create(_config, componentName) {
        return new BidRuntime_1.BidRuntime(componentName);
    }
    getHandlers(_deps, runtime, emitter, validate) {
        return [new SubmitBidHandler_1.SubmitBidHandler(runtime, emitter, validate)];
    }
}
exports.BidLoader = BidLoader;
