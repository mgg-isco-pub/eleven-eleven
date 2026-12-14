/* 
Context Service:
Responsible for managing and providing the current soccer context.
*/

import { LlmContext } from "../interfaces/LlmContext";
import { GameContext } from "../models/engine/GameContext";

export class ContextService {
    context: LlmContext ;

    constructor(context: GameContext) {
        /*this.context = context;

        */
       //TODO MGG - from the GameContext, populate the LlmContext, using the ball radius
    }

    getCurrentContext() {
        return this.context;    
    }
}