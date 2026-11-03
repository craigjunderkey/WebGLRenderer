class Cubemap
{
    constructor(facePaths, gl, onFinishedLoading)
    {
        if (Cubemap.shader === null || Cubemap.mesh === null)
            Cubemap.intialize(gl);

        Cubemap.facesLoaded = 0;
        gl.useProgram(Cubemap.shader);

        this.tex = gl.createTexture();
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_CUBE_MAP, this.tex);

        let onFaceLoaded = function()
        {
            Cubemap.facesLoaded++;
            
            if (Cubemap.facesLoaded != 6)
                return;

            gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
            gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

            onFinishedLoading();
        }
        
        for (let i = 0; i < 6; i++)
        {
            let image = new Image();
            image.tex = this.tex;
            image.onload = function()
            {
                gl.activeTexture(gl.TEXTURE1);
                gl.bindTexture(gl.TEXTURE_CUBE_MAP, this.tex);
                
                gl.texImage2D(
                    gl.TEXTURE_CUBE_MAP_POSITIVE_X + i,
                    0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image
                );

                onFaceLoaded();
            }
            image.src = facePaths[i];
        }

        console.log("Loaded cubemap (" + facePaths + ").");
    }

    tex;
    static shader = null;
    static mesh = null;
    static facesLoaded = 0;

    static intialize(gl)
    {
        Cubemap.shader = initShaders(gl, "skybox-vertex", "skybox-fragment");

        Cubemap.shader.projectionLoc = gl.getUniformLocation(Cubemap.shader, "projection");
        Cubemap.shader.viewLoc = gl.getUniformLocation(Cubemap.shader, "view");
        Cubemap.shader.samplerLoc = gl.getUniformLocation(Cubemap.shader, "cubemap");

        gl.useProgram(Cubemap.shader);
        Cubemap.shader.posLoc = gl.getAttribLocation(Cubemap.shader, "pos");
        gl.enableVertexAttribArray(Cubemap.shader.posLoc);

        Cubemap.mesh = new ShapeCube(2).buildPosOnlyMesh().makeBuffer(gl);
    }
    
    draw(gl, incomingShader, projection, view)
    {
        // switch to cubemap shader
        gl.useProgram(Cubemap.shader);

        // send uniforms
        view = transformRemoveTranslation(view);
        gl.uniformMatrix4fv(Cubemap.shader.projectionLoc, false, projection.entries);
        gl.uniformMatrix4fv(Cubemap.shader.viewLoc, false, view.entries);
        gl.uniform1i(Cubemap.shader.samplerLoc, 1);

        // have to do this for some reason
        gl.enableVertexAttribArray(Cubemap.shader.posLoc);
        gl.disableVertexAttribArray(1);
        gl.disableVertexAttribArray(2);

        // make sure we're using the cubemap texture
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_CUBE_MAP, this.tex);

        // draw the mesh
        gl.depthFunc(gl.LEQUAL);
        gl.depthMask(false);
        
        gl.bindBuffer(gl.ARRAY_BUFFER, Cubemap.mesh.vbo);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, Cubemap.mesh.ebo);
        gl.vertexAttribPointer(Cubemap.shader.posLoc, 3, gl.FLOAT, false, 3 * 4, 0);
        gl.drawElements(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 0);
        
        gl.depthMask(true);
        gl.depthFunc(gl.LESS);

        // revert to the incoming shader
        gl.useProgram(incomingShader);
    }
}