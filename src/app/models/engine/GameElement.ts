import { Game } from "./Game";
import { Position } from "./Position";
import { Rectangle } from "./Rectangle";
import { Vector } from "./Vector";

export abstract class GameElement extends Position {
    dx: number;
    dy: number;
    speed: number = 0;
    radius: number;
    bounces: boolean = false;

    public render(color?: string): void {
        throw new Error("render needs to be implemented ");
    }

    public init() {
        this.speed = 0;
        this.dx = 0;
        this.dy = 0;
    }


    public contains(position: Position) {
        let dist = Game.calculateDistance(this, position);

        return (dist <= this.radius);
    }

    public madeContact(other: GameElement) {
        let d = Game.calculateDistance(this, other);

        return (d <= this.radius + other.radius);
    }

    public initRandomMovement(maxSpeed: number, factor: number) {
        this.speed = 3; //1 + Game.random(maxSpeed);
        do {
            this.dx = Game.random(factor) - factor / 2;
            this.dy = Game.random(factor) - factor / 2;
        } while ((this.dx == 0) || (this.dy == 0));
    }

    isMoving() {
        return (this.speed >= 1) && (this.absFloor(this.dx) >= 1 || this.absFloor(this.dy) >= 1);
    }

    absFloor(x: number) {
        return Math.floor(Math.abs(x));
    }

    updatePosition(): boolean {
        let prevX = this.x;
        let prevY = this.y;

        this.x = this.cx();
        this.y = this.cy();

        return (this.absFloor(this.x - prevX) >= 1) || (this.absFloor(this.y - prevY) >= 1);
    }

    updatePositionBound(bound: Rectangle): boolean {
        let prevX = this.x;
        let prevY = this.y;

        this.updateX(bound);
        this.updateY(bound);

        return (this.absFloor(this.x - prevX) >= 1) || (this.absFloor(this.y - prevY) >= 1);
    }

    updateX(bound: Rectangle) {
        let nx = this.cx();

        if ((nx - this.radius < bound.x) || (nx + this.radius > bound.rightSide)) {
            if (this.bounces) {
                this.dx *= -1;
            }
            else {
                this.dx = 0;
            }
            nx = this.cx();
        }
        this.x = nx;
    }

    updateY(bound: Rectangle) {
        let ny = this.cy();

        if ((ny - this.radius < bound.y) || (ny + this.radius > bound.bottomSide)) {
            if (this.bounces) {
                this.dy *= -1;
            }
            else {
                this.dy = 0;
            }
            ny = this.cy();
        }
        this.y = ny;
    }

    public moveToPosition(target: Position, speed: number, offset: number = 0) {
        let p = Game.calculateUnitDeltas(target, this);
        this.dx = p.x;
        this.dy = p.y;
        this.speed = speed;

        if (offset != 0) {
            this.x += offset * this.dx;
            this.y += offset * this.dy;
        }
    }

    public moveByVector(v: Vector, speed: number) {
        //v.p1 needs to be this.x, this.y for this to work correctly
        this.moveToPosition(v.p2, speed);
    }

    public isStill(): boolean {
        return (this.speed < 1) || ((Math.abs(this.dx) < 1) && (Math.abs(this.dy) < 1));
    }

    cx(): number {
        return this.x + this.dx * this.speed;
    }

    cy(): number {
        return this.y + this.dy * this.speed;
    }
}