import { FieldBounds as SoccerField } from '../SoccerField';
import { SoccerBall } from '../SoccerBall';
import { SoccerPlayer } from '../SoccerPlayer';
import { SoccerTeam } from '../SoccerTeam';
import { TeamFormation } from '../TeamFormation';
import { Game } from './Game';
import { Position } from './Position';
import { Rectangle } from './Rectangle';

export class GameContext {
  playerSize: number;
  ballRadius: number;
  maxPlayerSpeed: number;
  maxPassSpeed: number = 4;
  leftTeam: SoccerTeam;
  rightTeam: SoccerTeam;
  ball: SoccerBall;
  ctx: CanvasRenderingContext2D;
  gameField: Rectangle;
  soccerField: SoccerField;
  canvasWidth: number;
  canvasHeight: number;
  halfCanvasWidth: number;
  halfCanvasHeight: number;

  intervalID: any;
  startButtonText: string = 'START GAME';

  constructor(w: number, h: number, actx: CanvasRenderingContext2D) {
    this.ctx = actx;

    this.canvasHeight = h;
    this.canvasWidth = w;
    this.halfCanvasWidth = this.canvasWidth / 2;
    this.halfCanvasHeight = this.canvasHeight / 2;

    this.gameField = this.getGameField();

    this.soccerField = new SoccerField(this.canvasWidth, this.canvasHeight);
    this.playerSize = Math.floor(this.soccerField.height / 38);
    this.ballRadius = Math.floor(0.5 * this.playerSize);
    this.maxPlayerSpeed = 5;
  }

  prepare() {
    this.ball = new SoccerBall();

    this.leftTeam = new SoccerTeam({
      name: 'Santafe',
      color: 'rgb(255,0,0,0.4)',
      isLeftTeam: true,
      formation: new TeamFormation(4, 4, 2),
    });

    this.rightTeam = new SoccerTeam({
      name: 'Millos',
      color: 'rgb(0,0,255,0.4)',
      isLeftTeam: false,
      formation: new TeamFormation(5, 3, 2),
    });
  }

  public getOtherTeam(team: SoccerTeam): SoccerTeam {
    return team.name === this.leftTeam.name ? this.rightTeam : this.leftTeam;
  }

  private getGameField() {
    return new Rectangle({
      x: 0,
      y: 0,
      w: this.canvasWidth,
      h: this.canvasHeight,
    });
  }

  render() {
    this.soccerField.render();
    this.leftTeam.render();
    this.rightTeam.render();
    this.ball.render();
  }

  public getElementAtPosition(
    p: Position
  ): SoccerPlayer | SoccerBall | undefined {
    let elem: SoccerPlayer | SoccerBall | undefined = undefined;

    if (this.ball.contains(p)) {
      elem = this.ball;
    }

    if (!elem) {
      elem = this.leftTeam.playerOnPosition(p);

      if (!elem) {
        elem = this.rightTeam.playerOnPosition(p);
      }
    }

    return elem;
  }

  clearSoccerField() {
    this.ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
  }

  play() {
    this.leftTeam.play(this.ball);
    this.rightTeam.play(this.ball);
    this.ball.updatePositionBound(this.gameField);
    this.determinePossesion();
  }

  determinePossesion() {
    let t1Possesion: boolean = false;
    let t2Possesion: boolean = false;

    if (
      this.leftTeam.hasSelectedPlayer() &&
      this.rightTeam.hasSelectedPlayer()
    ) {
      t1Possesion = this.leftTeam.selectedPlayer.madeContact(this.ball);
      t2Possesion = this.rightTeam.selectedPlayer.madeContact(this.ball);

      if (t1Possesion && t2Possesion) {
        const t1Distance = this.leftTeam.distanceToSelectedPlayer(this.ball);
        const t2Distance = this.rightTeam.distanceToSelectedPlayer(this.ball);
        t1Possesion = t1Distance <= t2Distance;
        t2Possesion = !t1Possesion;
      }

      this.leftTeam.hasPossession = t1Possesion;
      this.rightTeam.hasPossession = t2Possesion;
    }
    this.ball.color = t1Possesion
      ? this.leftTeam.color
      : t2Possesion
      ? this.rightTeam.color
      : Game.ballColor;
  }

  startPauseGame() {
    if (!Game.inProgress) {
      this.intervalID = setInterval(
        this.draw.bind(null, this),
        Game.drawPeriod
      );
      this.startButtonText = 'PAUSE';
    } else {
      this.pgame();
    }

    Game.inProgress = !Game.inProgress;
  }

  pauseGame() {
    if (Game.inProgress) {
      this.pgame();
    }

    Game.inProgress = !Game.inProgress;
  }

  private pgame() {
    clearInterval(this.intervalID);
    this.startButtonText = 'CONTINUE';
  }

  refreshPositions() {
    this.draw(this, false);
  }

  draw(gc: GameContext, play: boolean = true) {
    gc.clearSoccerField();

    gc.leftTeam.selectPlayerClosesTo(gc.ball);
    gc.rightTeam.selectPlayerClosesTo(gc.ball);

    gc.render();

    if (play) {
      gc.play();
    }
  }
}
