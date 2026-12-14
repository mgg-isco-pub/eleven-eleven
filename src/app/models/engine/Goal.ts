import { Game } from './Game';
import { Position } from './Position';
import { Rectangle } from './Rectangle';

export class Goal {
  top: Position;
  bottom: Position;
  bounds: Rectangle;

  constructor(model?: Partial<Goal>) {
    Object.assign(this, model);
  }

  static prepareByX(
    x1: number,
    goalSize: number,
    halfCanvasHeight: number,
    isLeftGoal: boolean
  ): Goal {
    let g: Goal;
    let dy = goalSize / 2;

    g = new Goal({
      top: new Position({
        x: x1,
        y: halfCanvasHeight - dy,
      }),
      bottom: new Position({
        x: x1,
        y: halfCanvasHeight + dy,
      }),
    });

    let goalDeep = goalSize / 2;

    g.bounds = new Rectangle({
      x: isLeftGoal ? g.top.x - goalDeep : g.top.x,
      y: g.top.y,
      w: goalDeep,
      h: goalSize,
    });

    return g;
  }

  public randomPositionInGoal(): Position {
    return Game.randomPositionOverLine(this.bottom, this.top);
  }

  render() {
    console.log(this.bounds);
    Game.drawRectangle(this.bounds, 'white');
  }
}
