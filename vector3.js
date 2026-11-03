class Vector3
{
    constructor(x, y, z)
    {
        this.x = x;
        this.y = y;
        this.z = z;
    }

    x;
    y;
    z;

    cross(other)
    {
        return new Vector3(
            this.y * other.z - this.z * other.y,
            this.z * other.x - this.x * other.z,
            this.x * other.y - this.y * other.x
        );
    }

    dot(other)
    {
        return this.x * other.x + this.y * other.y + this.z * other.z;
    }

    static fromList(xyz)
    {
        return new Vector3(xyz[0], xyz[1], xyz[2]);
    }

    static fromColumn(matrix)
    {
        return new Vector3(matrix.at(0, 0), matrix.at(1, 0), matrix.at(2, 0));
    }

    add(other)
    {
        return new Vector3(this.x + other.x, this.y + other.y, this.z + other.z);
    }

    subtract(other)
    {
        return new Vector3(this.x - other.x, this.y - other.y, this.z - other.z);
    }

    multiply(scalar)
    {
        return new Vector3(scalar * this.x, scalar * this.y, scalar * this.z);
    }

    lengthSquared()
    {
        return this.x * this.x + this.y * this.y + this.z * this.z;
    }

    length()
    {
        return Math.sqrt(this.lengthSquared());
    }

    normalize()
    {
        let length = this.length();
        let vec;

        if (length == 0)
        {
            vec = new Vector3(0, 0, 0);
        }
        else
        {
            vec = new Vector3(this.x / length, this.y / length, this.z / length);
        }

        return vec;
    }

    static get ZERO() { return new Vector3(0, 0, 0); }

    toString()
    {
        return "[" + this.x + " " + this.y + " " + this.z + "]";
    }

    toColumn()
    {
        let column = new Matrix(4, 1);
        column.set(0, 0, this.x);
        column.set(1, 0, this.y);
        column.set(2, 0, this.z);
        column.set(3, 0, 1);
        return column;
    }
}