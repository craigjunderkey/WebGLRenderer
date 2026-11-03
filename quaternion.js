class Quaternion
{
    constructor(r, vec)
    {
        this.r = r;
        this.vec = vec;
    }
    
    r;
    vec;

    static identity()
    {
        return new Quaternion(1, new Vector3(0, 0, 0));
    }
    
    static fromVector(vec)
    {
        return new Quaternion(0, vec);
    }

    static fromOrientation(vec)
    {
        return new Quaternion(0, vec.normalize());
    }

    static fromPoint(x, y, z)
    {
        return new Quaternion(0, new Vector3(x, y, z));
    }

    static fromAxisAngle(axis, angle)
    {
        let halfAngle = angle / 2;
        return new Quaternion(Math.cos(halfAngle), axis.multiply(Math.sin(halfAngle)));
    }
    
    add(other)
    {
        return new Quaternion(this.r + other.r, this.vec.add(other.vec));
    }

    multiply(scalar)
    {
        return new Quaternion(this.r * scalar, this.vec.multiply(scalar));
    }

    rightMultiply(other)
    {
        let r = this.r * other.r - this.vec.dot(other.vec);
        let vec = this.vec.multiply(other.r)
            .add(other.vec.multiply(this.r))
            .add(this.vec.cross(other.vec));
        return new Quaternion(r, vec);
    }
    
    leftMultiply(other)
    {
        return other.rightMultiply(this);
    }

    dot(other)
    {
        return this.r * other.r + this.vec.dot(other.vec);
    }

    lengthSquared()
    {
        return this.r * this.r + this.vec.lengthSquared();
    }

    length()
    {
        return Math.sqrt(this.lengthSquared());
    }

    inverse()
    {
        let scalar = 1 / this.lengthSquared();
        return new Quaternion(this.r * scalar, this.vec.multiply(-scalar));
    }

    conjugate()
    {
        return new Quaternion(this.r, this.vec.multiply(-1));
    }

    normalize()
    {
        let scalar = 1 / this.length();
        return new Quaternion(this.r * scalar, this.vec.multiply(scalar));
    }

    rotateBy(rotationQuaternion)
    {
        return rotationQuaternion.rightMultiply(
            this.rightMultiply(rotationQuaternion.inverse())
        );
    }

    toRotationMatrix()
    {
        let matrix = makeIdentityMatrix(4);
        matrix.set(0, 0, 1 - 2 * this.vec.y * this.vec.y - 2 * this.vec.z * this.vec.z);
        matrix.set(1, 0, 2 * this.vec.x * this.vec.y - 2 * this.r * this.vec.z);
        matrix.set(2, 0, 2 * this.vec.x * this.vec.z - 2 * this.r * this.vec.y);
        matrix.set(0, 1, 2 * this.vec.x * this.vec.y - 2 * this.r * this.vec.z);
        matrix.set(1, 1, 1 - 2 * this.vec.x * this.vec.x - 2 * this.vec.z * this.vec.z);
        matrix.set(2, 1, 2 * this.vec.y * this.vec.z - 2 * this.r * this.vec.x);
        matrix.set(0, 2, 2 * this.vec.x * this.vec.z - 2 * this.r * this.vec.y);
        matrix.set(1, 2, 2 * this.vec.y * this.vec.z - 2 * this.r * this.vec.x);
        matrix.set(2, 2, 1 - 2 * this.vec.x * this.vec.x - 2 * this.vec.y * this.vec.y);
        return matrix;
    }
}