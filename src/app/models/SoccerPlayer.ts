import { Game } from './engine/Game';
import { GameElement } from './engine/GameElement';
import { PlayerRole } from './PlayerRole';
import { Rectangle } from './engine/Rectangle';
import { SoccerBall } from './SoccerBall';
import { SoccerTeam } from './SoccerTeam';
import { Position } from './engine/Position';
import { GridNode } from './GridNode';
import { Vector } from './engine/Vector';
import { PlayerAction } from './PlayerAction';
import * as moment from 'moment';
import { Moment } from 'moment';

export class SoccerPlayer extends GameElement {
  lastAction: PlayerAction;
  actionTimestamp: Moment;
  index: number;
  isSelectedPlayer: boolean;
  team: SoccerTeam;
  role: PlayerRole;
  influenceArea: Rectangle;

  constructor(model?: Partial<SoccerPlayer>) {
    super();
    Object.assign(this, model);
    this.radius = Game.context.playerSize;
    this.setAction(PlayerAction.Still);
    this.init();
  }

  public get name() {
    return PlayerAction[this.lastAction];
  }

  public setAction(a: PlayerAction) {
    this.lastAction = a;
    this.actionTimestamp = Game.getMomentNow();
  }

  public getSecondsSinceLastAction(): number {
    return moment
      .duration(Game.getMomentNow().diff(this.actionTimestamp))
      .asSeconds();
  }

  public equals(other: SoccerPlayer): boolean {
    return (
      !!other &&
      this.index === other.index &&
      this.team.name === other.team.name
    );
  }

  public isRelevantPlayer(other: SoccerPlayer): boolean {
    let isNearPlayer = Math.abs(this.role - other.role) <= 1;

    isNearPlayer =
      isNearPlayer &&
      (this.role !== other.role ||
        (this.role === other.role && Math.abs(this.index - other.index) == 1));

    return isNearPlayer;
  }

  public leftRight(left: number, right: number) {
    return this.team.leftRight(left, right);
  }

  public determineInfluenceArea() {
    let area = new Rectangle();
    let teamArea = this.team.influenceArea;
    let formation = this.team.formation;
    let x1: number = Game.context.soccerField.bounds.x;
    let y1: number = Game.context.soccerField.bounds.y;
    switch (this.role) {
      case PlayerRole.GoalKeeper:
        area.w = Game.context.soccerField.width / 8;
        area.h = Game.context.soccerField.height / 2;
        area.x = this.leftRight(
          x1,
          x1 + Game.context.soccerField.bounds.w - area.w
        );
        area.y = y1 + (Game.context.soccerField.height - area.h) / 2;
        break;

      case PlayerRole.Defender:
        area.w = teamArea.w / 3;
        area.h = teamArea.h / formation.numDefenders;
        area.x = this.leftRight(teamArea.x, teamArea.rightSide - area.w);
        area.y = y1 + area.h * (this.index - 2);
        break;
      case PlayerRole.Midfielder:
        area.w = teamArea.w / 3;
        area.h = teamArea.h / formation.numMidlefielders;
        area.x = this.leftRight(
          teamArea.x + area.w,
          teamArea.rightSide - 2 * area.w
        );
        area.y = y1 + area.h * (this.index - formation.numDefenders - 2);
        break;
      case PlayerRole.Attacker:
        area.w = teamArea.w / 3;
        area.h = teamArea.h / formation.numAttackers;
        area.x = this.leftRight(teamArea.x + 2 * area.w, teamArea.x);
        area.y =
          y1 +
          area.h *
            (this.index -
              formation.numDefenders -
              formation.numMidlefielders -
              2);
        break;
    }

    this.influenceArea = area;
  }

  public override render(color?: string): void {
    const deltaX = this.name.length == 2 ? -2 : 1;
    const playerColor =
      this.role == PlayerRole.GoalKeeper ? Game.goalKeeperColor : color!;

    Game.fillCircle(this.x, this.y, this.radius, playerColor);

    //DEBUG action
    Game.drawText(
      this.x + deltaX - this.radius,
      this.y - 3 + this.radius / 2,
      this.name,
      Game.numberColor,
      12
    );
    /*for shirt number 
        Game.drawText(this.x + deltaX - this.radius / 2, this.y - 3 + this.radius / 2, this.name, Game.numberColor, 12); 
        */

    if (this.isSelectedPlayer) {
      Game.drawPlayerSelection(this.x, this.y);
    }

    if (this.influenceArea && Game.showInfluence) {
      Game.drawRectangle(this.influenceArea, this.team.color);
    }
  }

  public isTimeForPass(ball: SoccerBall) {
    let passIt: boolean;

    passIt = this.influenceArea.isNearBorder(this, 2 * this.radius);

    //TODO: when distance to goal is <= shooting power: shoot!
    if (!passIt) {
      let closestOppositePlayer = Game.context
        .getOtherTeam(this.team)
        .getPlayerClosesTo(ball);

      let dist = Game.calculateDistance(this, closestOppositePlayer);

      passIt = dist < 3 * this.radius;
    }

    return passIt;
  }

  public getOtherTeam() {
    return Game.context.getOtherTeam(this.team);
  }

  executePass(ball: SoccerBall) {
    this.randomPass(ball);
    this.setAction(PlayerAction.JustPassed);
  }

  public play(ball: SoccerBall) {
    let playermoved = false;

    if (this.team.hasPossession) {
      if (this.isSelectedPlayer) {
        if (this.isTimeForPass(ball)) {
          this.executePass(ball);
        } else {
          let attackTarget = this.isOnLeftTeam()
            ? Game.context.soccerField.rightGoal.randomPositionInGoal()
            : Game.context.soccerField.leftGoal.randomPositionInGoal();
          this.setAction(PlayerAction.MoveWithBall);
          this.moveToPosition(attackTarget, Game.context.maxPlayerSpeed - 2);
          ball.moveToPosition(this, Game.context.maxPlayerSpeed);
          playermoved = true;
        }
      } else {
        //TODO: logic to move forward with player with ball
        playermoved = this.moveWithoutPossesion(ball);
      }
    } else {
      playermoved = this.moveWithoutPossesion(ball);
    }

    if (playermoved) {
      this.updatePositionBound(this.influenceArea);
      this.updatePlayerGridDistances();
    }
  }

  public updatePlayerGridDistances() {
    this.team.playersGrid.updateDistancesTo(this);
  }

  public randomPass(ball: SoccerBall) {
    let relevant: GridNode[] = this.relevantPlayers();

    let index = Game.random(relevant.length - 1);

    let p = relevant[index].opposite(this);
    ball.moveToPosition(
      p,
      Game.context.maxPassSpeed * Game.context.maxPlayerSpeed,
      this.radius
    );
  }

  relevantPlayers(): GridNode[] {
    return this.team.playersGrid.relevantPlayers(this);
  }

  //both player and target are in the player influence area
  public insideInfluenceAreaWith(target: Position) {
    return (
      this.influenceArea.contains(target) && this.influenceArea.contains(this)
    );
  }

  public isOutsideInfluenceArea(): boolean {
    return !this.influenceArea.contains(this);
  }

  public moveWithoutPossesion(ball: SoccerBall): boolean {
    let playermoved = false;

    if (this.role === PlayerRole.GoalKeeper) {
      playermoved = this.goalKeeperPosition();
    } else {
      let highTension = this.team.playersGrid.filterByTension(2, this);

      this.adjustTeamInfluenceArea(ball);

      //avoid chaising the pass made by the same player
      let playerJustPassed =
        this.lastAction == PlayerAction.JustPassed &&
        this.getSecondsSinceLastAction() < 2;

      if (!playerJustPassed) {
        if (this.isSelectedPlayer || this.insideInfluenceAreaWith(ball)) {
          this.setAction(PlayerAction.ChaseBall);
          let p = new Position({
            x: ball.x + ball.speed * ball.dx,
            y: ball.y + ball.speed * ball.dy,
          });

          this.moveToPosition(p, Game.context.maxPlayerSpeed);
          playermoved = this.updatePositionBound(Game.context.gameField);
        } else if (highTension.length >= 2) {
          let v = Vector.add(
            GridNode.convertToVectorByPlayer(highTension, this)
          )!;
          this.moveByVector(v, Game.context.maxPlayerSpeed / 2);

          if (Game.showGridMovement) {
            Game.drawVector(v!);
          }
          this.setAction(PlayerAction.HighTension);
          playermoved = this.updatePositionBound(this.influenceArea);
        } else {
          this.backToFormation();
          playermoved = this.updatePosition();
        }

        //TODO: FIXING players that should move
        if (
          ![
            PlayerAction.Still,
            PlayerAction.BackToFormation,
            PlayerAction.ChaseBall,
          ].includes(this.lastAction) &&
          !this.isMoving()
        ) {
          this.backToFormation();
          playermoved = this.updatePosition();
        }

        if (playermoved) {
          this.updatePlayerGridDistances();
        }
      }
    }

    return playermoved;
  }

  adjustTeamInfluenceArea(ball: SoccerBall) {
    const bx = ball.x;
    const leftteam = this.isOnLeftTeam();
    const rs = this.team.influenceArea.rightSide;
    const ls = this.team.influenceArea.x;
    const mid = Game.context.halfCanvasWidth;

    if (
      (leftteam &&
        (bx - ball.radius > rs || (bx > mid && bx + ball.radius < rs))) ||
      (!leftteam &&
        (bx + ball.radius < ls || (bx < mid && bx - ball.radius > ls)))
    ) {
      if (leftteam) {
        this.team.influenceArea.w += bx - rs;
      } else {
        let dx = ls - bx;
        this.team.influenceArea.x -= dx;
        this.team.influenceArea.w += dx;
      }
      this.team.calculatePlayersInfluenceArea();
    }
  }

  public backToFormation() {
    let areaCenter = this.influenceArea.centerPosition;
    const dist = Game.calculateDistance(this, areaCenter);

    if (dist > 2 * this.radius) {
      this.setAction(PlayerAction.BackToFormation);
      this.moveToPosition(areaCenter, Game.context.maxPlayerSpeed - 1);
    } else {
      this.setAction(PlayerAction.Still);
      this.init();
    }
  }

  public isOnLeftTeam(): boolean {
    return this.team.isLeftTeam;
  }

  public override setPosition(p: Position) {
    super.setPosition(p);

    if (Game.context) {
      this.team.selectPlayerClosesTo(Game.context.ball);
    }

    if (this.team.playersGrid) {
      this.team.playersGrid.updateDistancesTo(this);
    }
  }

  public initialPosition() {
    if (this.role === PlayerRole.GoalKeeper) {
      this.goalKeeperPosition();
    } else {
      this.setPosition(this.influenceArea.centerPosition);
    }
  }

  public goalKeeperPosition(): boolean {
    let x1: number = Game.context.soccerField.bounds.x;
    this.x = this.leftRight(x1, x1 + Game.context.soccerField.width);
    this.y = Game.context.halfCanvasHeight;
    this.speed = 0;

    return false;
  }

  public randomPosition() {
    this.setPosition(Game.context.gameField.randomPosition(this.radius));
  }
}
