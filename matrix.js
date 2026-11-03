class Matrix
{
    constructor(height, width)
    {
        this.#height = height;
        this.#width = width;
        this.entries = new Float32Array(height * width);
    }
    
    entries;

    #height;
    get height() { return this.#height; }
    
    #width;
    get width() { return this.#width; }

    index(row, col)
    {
        return col * this.height + row;
    }

    at(row, col)
    {
        return this.entries[this.index(row, col)];
    }

    set(row, col, value)
    {
        this.entries[this.index(row, col)] = value;
    }

    toString()
    {
        let string = "";

        for (let row = 0; row < this.#height; row++)
        {
            let currentRow = "";
            for (let col = 0; col < this.#width; col++)
            {
                currentRow += this.at(row, col).toString() + " ";
            }
            string += currentRow + "\n";
        }
        
        return string;
    }

    rightMultiply(by)
    {
        let result = matrixMultiply(this, by);
        this.entries = result.entries;
        this.#width = result.width;
        this.#height = result.height;
        return this;
    }

    leftMultiply(by)
    {
        let result = matrixMultiply(by, this);
        this.entries = result.entries;
        this.#width = result.width;
        this.#height = result.height;
        return this;
    }

    scalarMultiply(scalar)
    {
        let result = new Matrix(this.#height, this.#width);
        for (let i = 0; i < this.entries.length; i++)
        {
            result.entries[i] = this.entries[i] * scalar;
        }
        return result;
    }

    clone()
    {
        let matrix = new Matrix(this.#height, this.#width);
        matrix.entries = new Float32Array(this.entries);
        return matrix;
    }

    extractColumn(col)
    {
        let vec = new Matrix(this.height, 1);
        for (let row = 0; row < this.height; row++)
        {
            vec.set(row, 0, this.at(row, col));
        }
        return vec;
    }

    extractRegion(topLeftRow, topLeftCol, bottomRightRow, bottomRightCol)
    {
        let width = bottomRightCol - topLeftCol + 1;
        let height = bottomRightRow - topLeftRow + 1;
        let matrix = new Matrix(height, width);
        for (let i = 0; i < height; i++)
        {
            for (let j = 0; j < width; j++)
            {
                matrix.set(i, j, this.at(topLeftRow + i, topLeftCol + j));
            }
        }
        return matrix;
    }
    
    columns()
    {
        let columns = [];
        for (let col = 0; col < this.width; col++)
        {
            columns.push(this.extractColumn(col));
        }
        return columns;
    }

    transpose()
    {
        let matrix = new Matrix(this.#width, this.#height);
        for (let row = 0; row < this.#height; row++)
        {
            for (let col = 0; col < this.#width; col++)
            {
                matrix.set(col, row, this.at(row, col));
            }
        }
        return matrix;
    }

    // https://sdjee2015.wixsite.com/whyandhow/single-post/2017/01/22/determinant-of-a-matrix-using-recursion
    determinant()
    {
        if (this.#width != this.#height)
        {
            console.error("Cannot take the determinant of a non-square matrix.");
            return null;
        }

        let size = this.#width;
        let det = 0;

        if (size == 1)
        {
            det = this.at(0, 0);
        }
        else if (size == 2)
        {
            det = this.at(0, 0) * this.at(1, 1) - this.at(0, 1) * this.at(1, 0);
        }
        else // recursive case
        {
            for (let i = 0; i < size; i++)
            {
                // construct submatrix
                let submatrix = new Matrix(size - 1, size - 1);
                
                for (let col = 0; col < i; col++) // left segment 
                {
                    for (let row = 0; row < size - 1; row++)
                    {
                        submatrix.set(row, col, this.at(row + 1, col));
                    }
                }

                for (let col = i + 1; col < size; col++) // right segment
                {
                    for (let row = 0; row < size - 1; row++)
                    {
                        submatrix.set(row, col - 1, this.at(row + 1, col));
                    }
                }

                // add signed determinant
                let isEven = i % 2 == 0;
                let unsignedDet = this.at(0, i) * submatrix.determinant();
                if (isEven)
                    det += unsignedDet;
                else
                    det -= unsignedDet;
            }
        }
        
        return det;
    }
    
    // https://www.mathsisfun.com/algebra/matrix-inverse-minors-cofactors-adjugate.html
    inverse()
    {
        if (this.#width != this.#height)
        {
            console.error("Cannot take the inverse of a non-square matrix.");
            return null;
        }

        return this.minors().cofactors().transpose().scalarMultiply(1.0 / this.determinant());
    }

    minors()
    {
        if (this.#width != this.#height)
        {
            console.error("Cannot take the minors of a non-square matrix.");
            return null;
        }

        let size = this.#width;
        let matrix = new Matrix(this.#height, this.#width);
        
        for (let i = 0; i < size; i++)
        {
            for (let j = 0; j < size; j++)
            {
                let submatrix = new Matrix(size - 1, size - 1);

                // construct a submatrix of this such that
                // the row i and column j are excluded
                for (let row = 0; row < size - 1; row++)
                {
                    let adjRow = row;
                    if (row >= i) adjRow++;

                    for (let col = 0; col < size - 1; col++)
                    {
                        let adjCol = col;
                        if (col >= j) adjCol++;

                        submatrix.set(row, col, this.at(adjRow, adjCol));
                    }
                }

                // let (i, j) be its determinant
                matrix.set(i, j, submatrix.determinant());
            }
        }

        return matrix;
    }

    cofactors()
    {
        let matrix = new Matrix(this.#height, this.#width);

        for (let row = 0; row < this.#height; row++)
        {
            for (let col = 0; col < this.#width; col++)
            {
                let sign = Math.pow(-1, row + col);
                matrix.set(row, col, sign * this.at(row, col));
            }
        }

        return matrix;
    }
}

function makeIdentityMatrix(size)
{
    let matrix = new Matrix(size, size);
    for (let i = 0; i < size; i++)
    {
        matrix.set(i, i, 1);
    }
    return matrix;
}

function makeVector(length)
{
    let vector = new Matrix(length, 1);
    return vector;
}

function makePoint(length)
{
    let point = new Matrix(length, 1);
    point.set(length - 1, 0, 1);
    return point;
}

function matrixMultiply(matA, matB)
{
    let m = matA.height;
    let n = matA.width;
    let p = matB.width;

    if (matA.width != matB.height)
    {
        console.error(`Can't multiply a (${m} x ${n}) matrix by a (${matB.height} x ${p}) matrix.`);
        return null;
    }

    let result = new Matrix(m, p);

    for (let row = 0; row < m; row++)
    {
        for (let col = 0; col < p; col++)
        {
            let dotProduct = 0;
            
            for (let i = 0; i < n; i++)
            {
                dotProduct += matA.at(row, i) * matB.at(i, col);
            }

            result.set(row, col, dotProduct);
        }
    }

    return result;
}

function makeTranslate(x, y, z)
{
    let matrix = makeIdentityMatrix(4);
    matrix.set(0, 3, x);
    matrix.set(1, 3, y);
    matrix.set(2, 3, z);
    return matrix;
}

function makeRotateX(angle)
{
    let matrix = new Matrix(4, 4);
    matrix.set(0, 0, 1);
    matrix.set(1, 1, Math.cos(angle));
    matrix.set(1, 2, -Math.sin(angle));
    matrix.set(2, 1, Math.sin(angle));
    matrix.set(2, 2, Math.cos(angle));
    matrix.set(3, 3, 1);
    return matrix;
}

function makeRotateY(angle)
{
    let matrix = new Matrix(4, 4);
    matrix.set(0, 0, Math.cos(angle));
    matrix.set(2, 0, -Math.sin(angle));
    matrix.set(1, 1, 1);
    matrix.set(0, 2, Math.sin(angle));
    matrix.set(2, 2, Math.cos(angle));
    matrix.set(3, 3, 1);
    return matrix;
}

function makeRotateZ(angle)
{
    let matrix = new Matrix(4, 4);
    matrix.set(0, 0, Math.cos(angle));
    matrix.set(1, 0, Math.sin(angle));
    matrix.set(0, 1, -Math.sin(angle));
    matrix.set(1, 1, Math.cos(angle));
    matrix.set(2, 2, 1);
    matrix.set(3, 3, 1);
    return matrix;
}

function makeRotateXYZ(xRot, yRot, zRot)
{
    let matrix = makeRotateX(xRot)
        .leftMultiply(makeRotateY(yRot))
        .leftMultiply(makeRotateZ(zRot));
    return matrix;
}

function makeScale(x, y, z)
{
    let matrix = makeIdentityMatrix(4);
    matrix.set(0, 0, x);
    matrix.set(1, 1, y);
    matrix.set(2, 2, z);
    return matrix;
}

function makeTrs(translate, xyzAngles, scale)
{
    let translateMatrix = makeTranslate(translate[0], translate[1], translate[2]);
    let rotateMatrix = makeRotateXYZ(xyzAngles[0], xyzAngles[1], xyzAngles[2]);
    let scaleMatrix = makeScale(scale[0], scale[1], scale[2]);
    return scaleMatrix.leftMultiply(rotateMatrix).leftMultiply(translateMatrix);
}

function makePerspectiveProjection(zNear, zFar, aspectRatio, fov)
{
    fov *= Math.PI / 180;
    let tanHalfFov = Math.tan(fov / 2);
    let matrix = new Matrix(4, 4);
    matrix.set(0, 0, 1 / (aspectRatio * tanHalfFov));
    matrix.set(1, 1, 1 / tanHalfFov);
    matrix.set(2, 2, -(zFar + zNear)/(zFar - zNear));
    matrix.set(3, 2, -1);
    matrix.set(2, 3, -2 * zFar * zNear/(zFar - zNear));
    return matrix;
}

function transformGetOrigin(transform)
{
    return transform.extractColumn(transform.width - 1);
}

function transformGetBasis(transform)
{
    let basis = new Matrix(transform.height, transform.width - 1);
    for (let row = 0; row < basis.height; row++)
    {
        for (let col = 0; col < basis.width; col++)
        {
            basis.set(row, col, transform.at(row, col));
        }
    }
    return basis;
}

function transformRemoveTranslation(transform)
{
    let matrix = transform.clone();
    matrix.set(0, 3, 0);
    matrix.set(1, 3, 0);
    matrix.set(2, 3, 0);
    return matrix;
}
