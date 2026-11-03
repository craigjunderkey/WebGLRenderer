class Mesh
{
    constructor(vertices, indices)
    {
        this.#vertices = new Float32Array(vertices);
        this.#indices = new Uint16Array(indices);
    }

    #vertices;
    get vertices() { return this.#vertices; }

    #indices;
    get indices() { return this.#indices; }

    #vbo;
    get vbo() { return this.#vbo; }

    #ebo;
    get ebo() { return this.#ebo; }

    makeBuffer(gl)
    {
        this.#vbo = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, this.#vbo);
        gl.bufferData(gl.ARRAY_BUFFER, this.#vertices, gl.STATIC_DRAW);
        
        this.#ebo = gl.createBuffer();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.#ebo);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.#indices, gl.STATIC_DRAW);

        return this;
    }

    freeBuffer(gl)
    {
        gl.deleteBuffer(this.#ebo);
        gl.deleteBuffer(this.#vbo);
    }
}

class Material
{
    isUnlit = false;
    color = new Float32Array([1.0, 1.0, 1.0]);
    ambientCoeff = new Float32Array([1.0, 1.0, 1.0]);
    diffuseCoeff = new Float32Array([1.0, 1.0, 1.0]);
    specularCoeff = new Float32Array([0.9, 0.9, 0.9]);
    shininess = 50;
    reflectivity = 0.10;
    texture = null;

    bind(gl)
    {
        gl.uniform3fv(shaderProgram.colorLoc, this.color);
        gl.uniform3fv(shaderProgram.matAmbientLoc, this.ambientCoeff);
        gl.uniform3fv(shaderProgram.matDiffuseLoc, this.diffuseCoeff);
        gl.uniform3fv(shaderProgram.matSpecularLoc, this.specularCoeff);
        gl.uniform1f(shaderProgram.matShininessLoc, this.shininess);
        gl.uniform1f(shaderProgram.matReflectivityLoc, this.reflectivity);
        gl.uniform1i(shaderProgram.matIsUnlitLoc, this.isUnlit);
        
        if (this.texture != null)
        {
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, this.texture);
            gl.uniform1i(shaderProgram.matHasTextureLoc, 1);
        }
        else
        {
            gl.uniform1i(shaderProgram.matHasTextureLoc, 0);
        }
    }

    setIsUnlit(isUnlit)
    {
        this.isUnlit = isUnlit;
        return this;
    }

    setColor(color)
    {
        this.color = new Float32Array(color);
        return this;
    }

    setAmbientCoeff(ambientCoeff)
    {
        this.ambientCoeff = new Float32Array(ambientCoeff);
        return this;
    }

    setDiffuseCoeff(diffuseCoeff)
    {
        this.diffuseCoeff = new Float32Array(diffuseCoeff);
        return this;
    }

    setSpecularCoeff(specularCoeff)
    {
        this.specularCoeff = new Float32Array(specularCoeff);
        return this;
    }

    setShininess(shininess)
    {
        this.shininess = shininess;
        return this;
    }

    setReflectivity(reflectivity)
    {
        this.reflectivity = reflectivity;
        return this;
    }

    setTexture(texture)
    {
        this.texture = texture;
        return this;
    }
}

class ClassicCamera
{
    constructor(eyePos, centerOfInterest, upVector)
    {
        this.transform = Camera.makeOrientation(eyePos, centerOfInterest, upVector);
    }

    static makeOrientation(eyePos, centerOfInterest, upVector)
    {
        let n = centerOfInterest.subtract(eyePos).normalize();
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

    transform;
}