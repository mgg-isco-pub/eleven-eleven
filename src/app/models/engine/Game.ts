import * as moment from 'moment';
import { GameContext } from './GameContext';
import { Position } from './Position';
import { Rectangle } from './Rectangle';
import { Vector } from './Vector';
import { LlmContextSize } from '../../enums/LlmContextSize';

export class Game {
  static ballColor = 'white';
  static drawPeriod: number = 150;
  static goalKeeperColor = 'lightgreen';
  static numberColor = 'white';
  static inProgress = false;
  static showGridMovement = false;
  static showInfluence = true;
  static context: GameContext;
  static topBarHeight: number = 50;
  static contextSize: LlmContextSize = LlmContextSize.LOW;
  
  public static getBallInfluenceRadius() {
    let r = 0;
    
    if(Game.contextSize === LlmContextSize.LOW) {
      r = 3 * Game.context.soccerField.height / 9  ;
      }
    else if(Game.contextSize === LlmContextSize.MEDIUM) {
      r = 3 * Game.context.soccerField.width / 8;
    }
    else if(Game.contextSize === LlmContextSize.HIGH) {
      r = Game.context.soccerField.width / 2 + Game.context.soccerField.height / 5 ;
    } 

    return r ;
  }

  public static setLlmContextSize(event: any) {
    const value = event.target.value;
    if (value === 'SMALL') {
      Game.contextSize = LlmContextSize.LOW;
    } else if (value === 'MEDIUM') {
      Game.contextSize = LlmContextSize.MEDIUM;
    } else if (value === 'LARGE') {
      Game.contextSize = LlmContextSize.HIGH;
    }

    this.repaint();
  }

  public static toggleDebugInfluence() {
    this.showInfluence = !this.showInfluence;
    this.repaint();
  }

  public static toggleDebugGridMovement() {
    this.showGridMovement = !this.showGridMovement;
    this.repaint();
  }

  public static getMomentNow() {
    return moment(new Date());
  }

  public static repaint() {
    Game.context.clearSoccerField();
    Game.context.render();
  }

  public static distanceFromPointToLine(
    p: Position,
    lineA: Position,
    lineaB: Position
  ) {
    //https://www.quora.com/What-is-the-formula-of-the-distance-of-a-point-from-a-line
    //https://www.cuemath.com/geometry/two-point-form/
  }

  public static calculateMidPoint(p1: Position, p2: Position) {
    return new Position({
      x: p1.x + (p2.x - p1.x) / 2,
      y: p1.y + (p2.y - p1.y) / 2,
    });
  }

  public static calculateDistanceByDeltas(dx: number, dy: number): number {
    const dist = Math.sqrt(dx * dx + dy * dy);
    return dist;
  }

  public static calculateDistance(a: Position, b: Position): number {
    const dist = this.calculateDistanceByDeltas(b.x - a.x, b.y - a.y);
    return dist;
  }

  public static calculateUnitDeltas(
    dest: Position,
    origin: Position
  ): Position {
    let unit: Position;
    let dx: number;
    let dy: number;
    let h: number;

    dx = dest.x - origin.x;
    dy = dest.y - origin.y;
    h = this.calculateDistanceByDeltas(dx, dy);

    unit = new Position({
      x: h >= 1 ? dx / h : 0,
      y: h >= 1 ? dy / h : 0,
    });

    return unit;
  }

  public static random(max: number) {
    return Math.floor(Math.random() * max);
  }

  public static drawVector(v: Vector) {
    Game.drawLineByPositions(v.p1, v.p2, 'purple');
  }

  public static drawLineByPositions(p1: Position, p2: Position, color: string) {
    Game.drawLine(p1.x, p1.y, p2.x, p2.y, color);
  }

  public static drawLine(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: string
  ) {
    let ctx = this.context.ctx;

    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  public static drawRectangle(rect: Rectangle, color: string = 'red') {
    let ctx = this.context.ctx;
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.rect(rect.x, rect.y, rect.w, rect.h);
    ctx.stroke();
  }

  public static fillCircle(
    x: number,
    y: number,
    radius: number,
    color: string,
    alpha?: number
  ): void {
    let ctx = this.context.ctx;
    ctx.save();

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);

    if (alpha !== undefined) {
      ctx.globalAlpha = alpha;
    }
    ctx.fillStyle = color;
    ctx.fill();

    ctx.restore();
    ctx.strokeStyle = Game.numberColor;
    ctx.stroke();
  }

  public static drawCircle(
    x: number,
    y: number,
    radius: number,
    color: string
  ) {
    let ctx = this.context.ctx;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  public static drawText(
    x: number,
    y: number,
    text: string,
    color: string,
    fontSize: number
  ) {
    let ctx = this.context.ctx;
    ctx.beginPath();
    ctx.fillStyle = color;
    ctx.font = `${fontSize}px Georgia`;
    ctx.fillText(text, x, y);
    ctx.stroke();
  }

  public static drawPlayerSelection(x: number, y: number) {
    let ctx = this.context.ctx;
    let cy = y - Game.context.playerSize;
    ctx.beginPath();
    ctx.fillStyle = 'black';
    ctx.moveTo(x, cy);
    ctx.lineTo(x - 7, cy - 7);
    ctx.lineTo(x + 7, cy - 7);
    ctx.fill();
  }

  public static randomPositionOverLine(p1: Position, p2: Position): Position {
    let dist = this.calculateDistance(p1, p2);
    let rd = Game.random(dist);

    let unit = Game.calculateUnitDeltas(p2, p1);

    return new Position({
      x: p1.x + rd * unit.x,
      y: p1.y + rd * unit.y,
    });
  }
}
