import { Position } from "../models/engine/Position";
import { SoccerPlayer } from "../models/SoccerPlayer";
import { Goal } from "../models/engine/Goal";

export interface LlmContext {    
    ballPosition: Position
    relevantPlayers: SoccerPlayer[];
    myTeamGoalPosition: Goal;
    otherTeamGoalPosition: Goal;
}