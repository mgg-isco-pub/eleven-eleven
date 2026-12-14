import { MainAction } from "../../enums/MainAction";
import { ActionModifiers } from "../../interfaces/ActionModifiers";

/*

Engine Command:
- Main Action
- Action Modifier
- Direction (of the controlled player and the other players : new vectors ?)
*/
export interface EngineCommand {
    mainAction: MainAction;
    actionModifier: ActionModifiers;

    //TODO MGG - we need to use VECTORS and decide if this is the best way to represent this part of the Soccer Command
    direction: {
        controlledPlayer: { x: number; y: number };
        otherPlayers: { x: number; y: number }[];
    };
}