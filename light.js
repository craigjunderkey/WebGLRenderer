class Light
{
    position = new Float32Array([0.0, 0.0, 0.0]);
    ambientIntensity = new Float32Array([0.2, 0.25, 0.2]);
    diffuseIntensity = new Float32Array([0.8, 0.8, 0.8]);
    specularIntensity = new Float32Array([1.0, 1.0, 1.0]);

    setPosition(position)
    {
        this.position = new Float32Array(position);
        return this;
    }

    setAmbientIntensity(ambientIntensity)
    {
        this.ambientIntensity = new Float32Array(ambientIntensity);
        return this;
    }

    setDiffuseIntensity(diffuseIntensity)
    {
        this.diffuseIntensity = new Float32Array(diffuseIntensity);
        return this;
    }

    setSpecularIntensity(specularIntensity)
    {
        this.specularIntensity = new Float32Array(specularIntensity);
        return this;
    }
}

class SceneLighting
{
    lights = [];

    setLight(light)
    {
        // lights are stored in an array but we'll only allow
        // one light for the timebeing

        if (this.lights.length != 0)
        {
            this.lights[0] = light;
        }
        else
        {
            this.lights.push(light);
        }
        
        return this;
    }

    move(translation)
    {
        if (translation.lengthSquared() == 0)
            return;
        
        for (let i = 0; i < this.lights.length; i++)
        {
            let previousPos = this.lights[i].position;
            this.lights[i].setPosition(
                [
                    previousPos[0] + translation.x,
                    previousPos[1] + translation.y,
                    previousPos[2] + translation.z
                ]
            );
        }
    }

    bind(gl, transform)
    {
        let light = this.lights[0];

        // light parameters
        gl.uniform3fv(shaderProgram.lightAmbientLoc, light.ambientIntensity);
        gl.uniform3fv(shaderProgram.lightDiffuseLoc, light.diffuseIntensity);
        gl.uniform3fv(shaderProgram.lightSpecularLoc, light.specularIntensity);
        
        // light position
        let pos = makePoint(4);
        pos.set(0, 0, light.position[0]);
        pos.set(1, 0, light.position[1]);
        pos.set(2, 0, light.position[2]);
        pos = pos.leftMultiply(transform);
        gl.uniform3f(shaderProgram.lightPosLoc, pos.at(0, 0), pos.at(1, 0), pos.at(2, 0));
        
        return this;
    }

    drawLights(gl, transform)
    {
        for (let i = 0; i < this.lights.length; i++)
        {
            let mat = new Material().setIsUnlit(true).setColor(this.lights[i].diffuseIntensity);
            let obj = new RenderObject(
                new ShapeSphere(0.1, 15, 15),
                makeTrs(this.lights[i].position, [0.0, 0.0, 0.0], [1.0, 1.0, 1.0]).leftMultiply(transform),
                mat
            );
            obj.draw(gl);
            obj.destroy(gl);
        }
    }
}
