import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Game } from 'src/app/models/engine/Game';

@Component({
  selector: 'app-top-bar',
  templateUrl: './top-bar.component.html',
  styleUrls: ['./top-bar.component.css']
})
export class TopBarComponent implements OnInit {
  team1Name: string;
  team2Name: string;
  team1Color: string;
  team2Color: string;

  g = Game;

  constructor() { }

  ngOnInit(): void {
    if (Game.context) {
      this.team1Name = Game.context.leftTeam.name;
      this.team1Color = Game.context.leftTeam.color;
      this.team2Name = Game.context.rightTeam.name;
      this.team2Color = Game.context.rightTeam.color;
    }
    else {
      this.team1Name = 'T1';
      this.team1Color = 'black';
      this.team2Name = 'T2';
      this.team2Color = 'white';
    }
  }

  startClick() {
    Game.context.startPauseGame();
  }

}
