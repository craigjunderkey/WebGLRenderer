class RenderObject
{
    constructor(shape, transform, material, parent = this)
    {
        this.#mesh = shape.buildMesh().makeBuffer(gl);
        this.#transform = transform;
        this.#material = material;
        this.#parent = parent;
        this.#children = [];

        // add self as child to parent
        if (this.#parent !== this)
        {
            this.#parent.children.push(this);
        }
    }

    static gl;
    
    #mesh;
    get mesh() { return this.#mesh; }
    
    #transform;
    get transform() { return this.#transform; }

    #material;
    get material() { return this.#material; }

    #parent;
    get parent() { return this.#parent; }

    #children;
    get children() { return this.#children; }

    #behavior = function(trs, time, dt) { return trs; };
    get behavior() { return this.#behavior; }

    setBehavior(behavior)
    {
        this.#behavior = behavior;
        return this;
    }

    hasParent()
    {
        return this.#parent === this;
    }
    
    destroy(gl)
    {
        this.#mesh.freeBuffer(gl);

        for (let i = 0; i < this.#children.length; i++)
        {
            this.#children[i].destroy(gl);
        }

        this.#parent = null;
        this.#children = null;
    }

    update(time, dt)
    {
        this.#transform = this.#behavior(this.#transform, time, dt);
        
        for (let i = 0; i < this.#children.length; i++)
        {
            this.#children[i].update(time, dt);
        }
    }
    
    draw(gl, parentTransform = makeIdentityMatrix(4), useLocalCoordinates = false)
    {
        // get model transform
        let model;
        if (useLocalCoordinates)
        {
            model = parentTransform.clone().leftMultiply(this.#transform);
        }
        else
        {
            model = parentTransform.clone().rightMultiply(this.#transform);
        }

        // compute and send model-view matrix
        let modelView = matrixMultiply(viewMatrix, model);
        gl.uniformMatrix4fv(shaderProgram.modelViewLoc, false, modelView.entries);

        // compute and send normal matrix
        let normalMatrix = modelView.inverse().transpose();
        gl.uniformMatrix4fv(shaderProgram.normalMatrixLoc, false, normalMatrix.entries);

        // send material
        this.#material.bind(gl);

        // have to do this for some reason
        gl.enableVertexAttribArray(shaderProgram.vertexPosLoc);
        gl.enableVertexAttribArray(shaderProgram.normalLoc);
        gl.enableVertexAttribArray(shaderProgram.texCoordsLoc);

        // draw the mesh
        gl.bindBuffer(gl.ARRAY_BUFFER, this.#mesh.vbo);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.#mesh.ebo);
        gl.vertexAttribPointer(shaderProgram.vertexPosLoc, 3, gl.FLOAT, false, 8 * 4, 0);
        gl.vertexAttribPointer(shaderProgram.normalLoc, 3, gl.FLOAT, false, 8 * 4, 3 * 4);
        gl.vertexAttribPointer(shaderProgram.texCoordsLoc, 2, gl.FLOAT, false, 8 * 4, 6 * 4);
        gl.drawElements(gl.TRIANGLES, this.#mesh.indices.length, gl.UNSIGNED_SHORT, 0);
        
        // draw children
        for (let i = 0; i < this.#children.length; i++)
        {
            this.#children[i].draw(gl, model);
        }
    }
}