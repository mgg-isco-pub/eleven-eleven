import { Game } from "./engine/Game";
import { GridNode } from "./GridNode";
import { SoccerPlayer } from "./SoccerPlayer";

export class PlayersGrid {
    nodes: GridNode[] = [];

    exits(a: SoccerPlayer, b: SoccerPlayer): boolean {
        return this.nodes.some(pg => pg.contains(a, b))
    }

    add(a: SoccerPlayer, b: SoccerPlayer) {
        if (!this.exits(a, b)) {

            let gn = new GridNode({
                p1: a,
                p2: b
            });

            gn.calculateDistance();
            this.nodes.push(gn);
        }
    }

    filterByTension(t: number, p: SoccerPlayer): GridNode[] {
        return this.nodes.filter(n => n.containsPlayer(p) && n.tension === t);
    }

    relevantPlayers(p: SoccerPlayer): GridNode[] {
        return this.nodes.filter(n => n.containsPlayer(p));
    }

    updateDistancesTo(p: SoccerPlayer) {
        let relevant = this.relevantPlayers(p);
        relevant.forEach(n => n.calculateDistance());
    }

    log() {
        PlayersGrid.logNodes(this.nodes);
    }

    static logNodes(nodes: GridNode[]) {
        nodes.forEach(n => console.log(n.logStr));
    }
}