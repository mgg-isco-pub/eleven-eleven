export class TeamFormation {
    numDefenders: number;
    numMidlefielders: number;
    numAttackers: number;

    constructor(def: number, mid: number, att: number) {
        if (def + mid + att !== 10) {
            throw new Error('Formation number of players must add to be 10')
        } else {
            this.numDefenders = def;
            this.numMidlefielders = mid;
            this.numAttackers = att;
        }
    }
}