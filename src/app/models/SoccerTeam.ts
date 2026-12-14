import { GameElement } from './engine/GameElement';
import { PlayerRole } from './PlayerRole';
import { SoccerBall } from './SoccerBall';
import { SoccerPlayer } from './SoccerPlayer';
import { TeamFormation } from './TeamFormation';
import { TeamStrategy } from './TeamStrategy';
import { Position } from './engine/Position';
import { PlayersGrid } from './PlayersGrid';
import { Game } from './engine/Game';
import { Rectangle } from './engine/Rectangle';

export class SoccerTeam extends GameElement {
  name: string = 'TEAM NAME';
  color: string = 'black';
  playersOnField: SoccerPlayer[] = [];
  selectedPlayer: SoccerPlayer;
  hasPossession: boolean = false;
  isLeftTeam: boolean;
  formation: TeamFormation = new TeamFormation(4, 4, 2);
  strategy: TeamStrategy = TeamStrategy.Balanced;
  playersGrid: PlayersGrid;
  influenceArea: Rectangle;

  constructor(model: Partial<SoccerTeam>) {
    super();
    Object.assign(this, model);

    this.influenceArea = this.getTeamHalfField();

    for (let i = 1; i <= 11; i++) {
      let p = new SoccerPlayer({
        index: i,
        team: this,
        role: this.determineRoleByIndex(i),
      });
      this.playersOnField.push(p);
    }

    this.calculatePlayersInfluenceArea();
    this.initialPosition();
    this.preparePlayersGrid();
  }

  calculatePlayersInfluenceArea() {
    this.playersOnField.forEach((p) => {
      p.determineInfluenceArea();
    });
  }

  private getTeamHalfField() {
    let x1: number = Game.context.soccerField.bounds.x;
    return new Rectangle({
      x: this.leftRight(x1, x1 + Game.context.soccerField.halfWidth),
      y: Game.context.soccerField.bounds.y,
      w: Game.context.soccerField.halfWidth,
      h: Game.context.soccerField.height,
    });
  }

  public hasSelectedPlayer() {
    return !!this.selectedPlayer;
  }

  distanceToSelectedPlayer(p: Position) {
    return Game.calculateDistance(this.selectedPlayer, p);
  }

  public preparePlayersGrid() {
    this.playersGrid = new PlayersGrid();

    for (let i = 0; i < this.playersOnField.length; i++) {
      let cp = this.playersOnField[i];

      let relevantPlayers = this.playersOnField.filter((p) =>
        p.isRelevantPlayer(cp)
      );

      if (relevantPlayers) {
        relevantPlayers.forEach((rp) => {
          if (
            this.areAdjacentAttackers(cp, rp) ||
            Game.calculateDistance(cp, rp) < Game.context.halfCanvasHeight
          ) {
            this.playersGrid.add(cp, rp);
          }
        });
      }
    }
  }

  public areAdjacentAttackers(a: SoccerPlayer, b: SoccerPlayer): boolean {
    return (
      a.role === PlayerRole.Attacker &&
      b.role === PlayerRole.Attacker &&
      Math.abs(a.index - b.index) == 1
    );
  }

  /**
   * Returns the left or right number depending on the side of the team
   * @param left
   * @param right
   * @returns
   */
  public leftRight(left: number, right: number) {
    return this.isLeftTeam ? left : right;
  }

  public isOffensiveStrategy(): boolean {
    return this.strategy > TeamStrategy.Balanced;
  }

  public isDefensiveSTrategy(): boolean {
    return this.strategy < TeamStrategy.Balanced;
  }

  public play(ball: SoccerBall) {
    this.playersOnField.forEach((p) => p.play(ball));
  }

  public determineRoleByIndex(i: number): PlayerRole {
    let role: PlayerRole;
    const f = this.formation;

    if (i === 1) {
      role = PlayerRole.GoalKeeper;
    } else if (i >= 2 && i <= 2 + f.numDefenders - 1) {
      role = PlayerRole.Defender;
    } else if (
      i >= 2 + f.numDefenders &&
      i <= 2 + f.numDefenders + f.numMidlefielders - 1
    ) {
      role = PlayerRole.Midfielder;
    } else {
      role = PlayerRole.Attacker;
    }

    return role;
  }

  public setSelected(player: SoccerPlayer) {
    if (player) {
      if (this.selectedPlayer) {
        if (this.selectedPlayer.index !== player.index) {
          this.selectedPlayer.isSelectedPlayer = false;
          player.isSelectedPlayer = true;
        }
      } else {
        player.isSelectedPlayer = true;
      }
      this.selectedPlayer = player;
    } else {
      console.log('SELECTED PLAYER LOST !');
      if (Game.context) {
        Game.context.pauseGame();
      }
    }
  }

  public determinePlayerRelevantTo(
    target: GameElement,
    useInflueceArea: boolean
  ): SoccerPlayer {
    let playerFound: SoccerPlayer | undefined;

    if (useInflueceArea) {
      playerFound = this.playersOnField.find(
        (p) =>
          p.role !== PlayerRole.GoalKeeper &&
          p.influenceArea.contains(target, target.radius)
      );
    }

    let minDist: number = Number.MAX_SAFE_INTEGER;

    if (!playerFound) {
      this.playersOnField.forEach((o) => {
        let dist = Game.calculateDistance(o, target);
        if (dist < minDist) {
          playerFound = o;
          minDist = dist;
        }
      });
    }

    return playerFound!;
  }

  public getPlayerClosesTo(target: GameElement): SoccerPlayer {
    const usePlayerArea = false;
    return this.determinePlayerRelevantTo(target, usePlayerArea);
  }

  public selectPlayerClosesTo(target: GameElement) {
    let p = this.getPlayerClosesTo(target);
    this.setSelected(p);
  }

  public initialPosition() {
    this.playersOnField.forEach((p) => p.initialPosition());
  }

  public override render(color: string = this.color) {
    if (Game.showGridMovement) {
      this.playersGrid.nodes.forEach((n) => {
        let color =
          n.tension === 1 ? 'orange' : n.tension === 0 ? 'lightgreen' : 'red';

        Game.drawLineByPositions(n.p1, n.p2, color);
        let mid = Game.calculateMidPoint(n.p1, n.p2);
        Game.drawText(mid.x, mid.y, '' + n.dist, color, 14);
      });
    }

    this.playersOnField.forEach((p) => p.render(color));
  }

  public playerOnPosition(position: Position): SoccerPlayer | undefined {
    return this.playersOnField.find((player) => player.contains(position));
  }
}
