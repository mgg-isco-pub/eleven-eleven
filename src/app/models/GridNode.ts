import { Game } from './engine/Game';
import { Position } from './engine/Position';
import { Vector } from './engine/Vector';
import { SoccerPlayer } from './SoccerPlayer';

export class GridNode {
  p1: SoccerPlayer;
  p2: SoccerPlayer;
  dist: number;
  tension: number = 0;

  constructor(model?: Partial<GridNode>) {
    Object.assign(this, model);
  }

  public static convertToVectorByPlayer(nodes: GridNode[], p: SoccerPlayer) {
    let vecs: Vector[] = [];
    let v: Vector;

    if (nodes != null) {
      nodes.forEach((n) => {
        if (n.p1.equals(p)) {
          v = new Vector({ p1: n.p1, p2: n.p2 });
        } else {
          v = new Vector({ p1: n.p2, p2: n.p1 });
        }
        vecs.push(v);
      });
    }

    return vecs;
  }

  //When the grid node is  A-B or B-A if you provide A it will return B
  public opposite(p: SoccerPlayer): Position {
    return this.p1.equals(p) ? this.p2 : this.p1;
  }

  public contains(a: SoccerPlayer, b: SoccerPlayer) {
    return (
      (this.p1.equals(a) && this.p2.equals(b)) ||
      (this.p2.equals(a) && this.p1.equals(b))
    );
  }

  containsPlayer(p: SoccerPlayer): boolean {
    return this.p1.equals(p) || this.p2.equals(p);
  }

  public calculateDistance() {
    this.dist = Math.floor(Game.calculateDistance(this.p1, this.p2));
    this.calculateTension();
  }

  calculateTension() {
    const h = Game.context.soccerField.height;
    const noTension = h / 3;

    this.tension =
      this.dist > noTension && this.dist < h / 2
        ? 1
        : this.dist <= noTension
        ? 0
        : 2;
  }

  public get logStr() {
    return `${this.p1.team.name}: ${this.p1.index}-${
      this.p2.index
    }: ${Math.floor(this.dist)}`;
  }
}
