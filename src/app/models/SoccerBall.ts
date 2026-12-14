import { Game } from './engine/Game';
import { GameElement } from './engine/GameElement';
import { Position } from './engine/Position';

export class SoccerBall extends GameElement {
  color: string = Game.ballColor;

  constructor() {
    super();
    this.initialPosition();
  }

  initialPosition() {
    this.x = Game.context.halfCanvasWidth;
    this.y = Game.context.halfCanvasHeight;
    this.radius = Game.context.ballRadius;
    this.bounces = true;

    this.initRandomMovement(Game.context.maxPlayerSpeed, 4);
  }

  public override setPosition(p: Position) {
    super.setPosition(p);

    if (Game.context) {
      Game.context.determinePossesion();
    }
  }

  public override render(color?: string): void {
    Game.fillCircle(this.x, this.y, this.radius, color ? color : this.color);

    //if (Game.showInfluence) {
      const rr = Game.getBallInfluenceRadius();
      //Game.drawCircle(this.x, this.y, rr, "yellow");
      Game.fillCircle(this.x, this.y, rr, "yellow", 0.3);
    //}
  }
}
