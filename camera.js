class Camera
{
    constructor(eyePos, centerOfInterest, upVector)
    {
        this.eyePos = eyePos;
        this.upVector = upVector;
        this.orientation = Quaternion.fromOrientation(centerOfInterest.subtract(eyePos));
    }

    static makeTransform(eyePos, forwardVec, upVector)
    {
        let n = forwardVec.normalize();
        let u = upVector.cross(n).normalize();
        let v = n.cross(u);

        let origin = makeTranslate(-eyePos.x, -eyePos.y, -eyePos.z);
        
        let basis = makeIdentityMatrix(4);
        basis.set(0, 0, u.x);
        basis.set(1, 0, v.x);
        basis.set(2, 0, n.x);
        basis.set(0, 1, u.y);
        basis.set(1, 1, v.y);
        basis.set(2, 1, n.y);
        basis.set(0, 2, u.z);
        basis.set(1, 2, v.z);
        basis.set(2, 2, n.z);

        return origin.leftMultiply(basis);
    }

    rotateX(angle)
    {
        this.orientation = this.orientation.rotateBy(Quaternion.fromAxisAngle(new Vector3(1, 0, 0), angle));
    }

    rotateY(angle)
    {
        this.orientation = this.orientation.rotateBy(Quaternion.fromAxisAngle(new Vector3(0, 1, 0), angle));
    }

    rotateZ(angle)
    {
        let up = makeRotateZ(angle).rightMultiply(this.upVector.toColumn());
        this.upVector = new Vector3(up.at(0, 0), up.at(1, 0), up.at(2, 0));
    }

    get transform()
    {
        return Camera.makeTransform(this.eyePos, this.orientation.vec, this.upVector);
    }

    basis()
    {
        let n = this.orientation.vec.normalize();
        let u = this.upVector.cross(n).normalize();
        let v = n.cross(u);

        let basis = makeIdentityMatrix(4);
        basis.set(0, 0, u.x);
        basis.set(1, 0, v.x);
        basis.set(2, 0, n.x);
        basis.set(0, 1, u.y);
        basis.set(1, 1, v.y);
        basis.set(2, 1, n.y);
        basis.set(0, 2, u.z);
        basis.set(1, 2, v.z);
        basis.set(2, 2, n.z);

        return basis;
    }

    basisAsVectors()
    {
        let n = this.orientation.vec.normalize();
        let u = this.upVector.cross(n).normalize();
        let v = n.cross(u);
        
        return [
            new Vector3(u.x, v.x, n.x),
            new Vector3(u.y, v.y, n.y),
            new Vector3(u.z, v.z, n.z)
        ];
    }
    
    orientation;
    upVector;
    eyePos;
}