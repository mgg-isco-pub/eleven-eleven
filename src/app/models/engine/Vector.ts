import { Position } from "./Position";

export class Vector {
    p1: Position;
    p2: Position;

    constructor(model?: Partial<Vector>) {
        Object.assign(this, model);
    }

    public static add(vecs: Vector[]): Vector | undefined {
        let vec: Vector | undefined;
        let numVecs = vecs.length;

        if (vecs && numVecs > 0) {

            if (numVecs >= 2) {
                let cdx: number = 0;
                let cdy: number = 0;

                vec = new Vector({
                    p1: new Position({
                        x: vecs[0].p1.x,
                        y: vecs[0].p1.y
                    })
                });

                for (let i = 0; i < numVecs; i++) {
                    cdx += vecs[i].p2.x - vecs[i].p1.x;
                    cdy += vecs[i].p2.y - vecs[i].p1.y;
                }

                vec.p2 = new Position({
                    x: vec.p1.x + cdx,
                    y: vec.p1.y + cdy
                });
            }
            else {
                vec = vecs[0];
            }
        }

        return vec;
    }

}