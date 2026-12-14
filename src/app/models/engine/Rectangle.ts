import { Game } from "./Game";
import { Position } from "./Position";

export class Rectangle extends Position {
    w: number;
    h: number;

    constructor(model?: Partial<Rectangle>) {
        super();
        Object.assign(this, model);
    }

    isNearBorder(p: Position, borderSize: number): boolean {
        let center = this.centerPosition;
        let dx: number;
        let dy: number;

        dx = Math.abs((p.x <= center.x) ? p.x - this.x : this.rightSide - p.x);
        dy = Math.abs((p.y <= center.y) ? p.y - this.y : this.rightSide - p.y);

        return (dx <= borderSize) || (dy <= borderSize)
    }

    contains(p: Position, margin: number = 0) {
        let contained = false;

        contained = p.x + margin >= this.x && p.x <= this.rightSide + margin;
        contained &&= p.y - margin >= this.y && p.y <= this.bottomSide + margin;

        return contained;
    }

    get rightSide(): number {
        return this.x + this.w;
    }

    get bottomSide(): number {
        return this.y + this.h;
    }

    get centerPosition(): Position {
        return new Position({
            x: this.x + this.w / 2,
            y: this.y + this.h / 2
        });
    }

    randomPosition(border: number = 0): Position {
        return new Position({
            x: this.x + border + Game.random(this.w - 2 * border),
            y: this.y + border + Game.random(this.h - 2 * border)
        });

    }
}