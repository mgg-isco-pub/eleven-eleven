import { Game } from './engine/Game';
import { Goal } from './engine/Goal';
import { Rectangle } from './engine/Rectangle';

export class FieldBounds {
  width: number;
  height: number;
  halfWidth: number;
  halfHeight: number;

  bounds: Rectangle;

  goalSize: number;
  leftGoal: Goal;
  leftArea: Rectangle;

  rightGoal: Goal;
  rightArea: Rectangle;

  constructor(canvasWidth: number, canvasHeight: number) {
    this.width = canvasWidth * 0.9;
    this.height = canvasHeight * 0.9;
    this.halfWidth = this.width / 2;
    this.halfHeight = this.height / 2;

    this.goalSize = Math.floor(this.height / 8);
    this.bounds = new Rectangle({
      x: (canvasWidth - this.width) / 2,
      y: (canvasHeight - this.height) / 2,
      w: this.width,
      h: this.height,
    });

    this.leftGoal = Goal.prepareByX(
      this.bounds.x,
      this.goalSize,
      canvasHeight / 2,
      true
    );
    this.rightGoal = Goal.prepareByX(
      this.bounds.x + this.width,
      this.goalSize,
      canvasHeight / 2,
      false
    );
  }

  render() {
    Game.drawRectangle(this.bounds, 'white');

    let xMed = Game.context.halfCanvasWidth;

    this.paintMiddleLineAndCircle(xMed);

    this.leftGoal.render();
    this.rightGoal.render();
  }

  paintMiddleLineAndCircle(xMed: number) {
    //paint middle line and circle
    Game.drawLine(
      xMed,
      this.bounds.y,
      xMed,
      this.bounds.y + this.bounds.h,
      'white'
    );

    Game.drawCircle(
      xMed,
      Game.context.halfCanvasHeight,
      Game.context.halfCanvasHeight / 3,
      'white'
    );
  }
}
