export class Position {
    x: number;
    y: number;

    constructor(model?: Partial<Position>) {
        Object.assign(this, model);
    }

    public setPosition(p: Position) {
        this.x = p.x;
        this.y = p.y;
    }
}