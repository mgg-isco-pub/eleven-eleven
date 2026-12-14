import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Game } from 'src/app/models/engine/Game';
import { SoccerBall } from 'src/app/models/SoccerBall';
import { SoccerPlayer } from 'src/app/models/SoccerPlayer';
import { GameContext } from './models/engine/GameContext';
import { Position } from './models/engine/Position';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent implements OnInit {
  @ViewChild('soccerField', { static: true })
  soccerCanvas: ElementRef<HTMLCanvasElement>;
  soccerField: HTMLCanvasElement;
  dragElement: SoccerPlayer | SoccerBall | undefined = undefined;
  g = Game;

  ngOnInit(): void {
    this.soccerField = this.soccerCanvas.nativeElement;
    this.soccerField.height = window.innerHeight - Game.topBarHeight;
    this.soccerField.width = window.innerWidth - 7;

    const ctx: CanvasRenderingContext2D | null =
      this.soccerField.getContext('2d');

    if (ctx) {
      Game.context = new GameContext(
        this.soccerField.width,
        this.soccerField.height,
        ctx
      );
      Game.context.prepare();
      Game.context.render();
    }
  }

  onMouseMove(event: any) {
    if (this.dragElement) {
      this.dragElement.setPosition(
        this.canvasPosition(event.clientX, event.clientY)
      );
      Game.context.refreshPositions();
    }
  }

  //Convert event coordinates to canvas relative position
  canvasPosition(eventX: number, eventY: number) {
    return new Position({
      x: eventX - this.soccerField.offsetLeft - 5, //5 is the white line border of the field
      y: eventY - this.soccerField.offsetTop - 5,
    });
  }

  onMouseUp() {
    this.dragElement = undefined;
  }

  onMouseDown(event: any) {
    let p: Position;
    let elem: SoccerPlayer | SoccerBall | undefined = undefined;

    if (!Game.inProgress) {
      p = this.canvasPosition(event.clientX, event.clientY);
      elem = Game.context.getElementAtPosition(p);
      this.dragElement = elem;
    }
  }
}
