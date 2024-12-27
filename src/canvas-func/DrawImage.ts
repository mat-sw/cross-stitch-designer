import { Box, unit, X } from "../Exports";
import { PixelType } from "../func/types";
import DrawGrid from "./DrawCheckedGrid";
import DrawX from "./DrawX";

type DrawType = {
    pixels : PixelType[][]
    lineWidth : number,
    ctx : CanvasRenderingContext2D,
    board : X[],
    setBoard : React.Dispatch<React.SetStateAction<X[]>>,
    history : X[] | Box[],
    setHistory : React.Dispatch<React.SetStateAction<X[] | Box[]>>,
}

export default function DrawImage({pixels, lineWidth, ctx, board, setBoard} : DrawType) {
    const [height, width] = [pixels.length, pixels[0].length]

    let _board : X[] = []

    DrawGrid({sizingType : false, width : width / 5, height : height / 5, step : unit})

    for (let x = 0; x < width; x++) {
        for (let y = 0; y < height; y++) {
            _board.push(new X({
                x : x * unit,
                y : y * unit,
                color : `rgba(${pixels[x][y].r}, ${pixels[x][y].g}, ${pixels[x][y].b}, ${pixels[x][y].a})`,
                lineWidth,
                type : 'draw'
            }))
            DrawX({
                color: `rgba(${pixels[x][y].r}, ${pixels[x][y].g}, ${pixels[x][y].b}, ${pixels[x][y].a})`,
                lineWidth,
                x : x * unit,
                y : y * unit,
                unit,
                ctx
            })
        }
    }

    console.log(_board)
    setBoard(_board)
}