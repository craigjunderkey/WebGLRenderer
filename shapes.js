/**
 * every shape should have a buildMesh method
 */

// https://www.songho.ca/webgl/webgl_cube.html
class ShapeCube
{
    constructor(size)
    {
        this.#size = size;
    }

    #size;

    buildMesh()
    {
        let d = this.#size / 2;
        
        let vertices = [
            d, d, d, 0, 0, 1, 1, 0,
            -d, d, d, 0, 0, 1, 0, 0,
            -d, -d, d, 0, 0, 1, 0, 1,
            d, -d, d, 0, 0, 1, 1, 1,
            d, d, d, 1, 0, 0, 0, 0,
            d, -d, d, 1, 0, 0, 0, 1,
            d, -d, -d, 1, 0, 0, 1, 1,
            d, d, -d, 1, 0, 0, 1, 0,
            d, d, d, 0, 1, 0, 1, 1,
            d, d, -d, 0, 1, 0, 1, 0,
            -d, d, -d, 0, 1, 0, 0, 0,
            -d, d, d, 0, 1, 0, 0, 1,
            -d, d, d, -1, 0, 0, 1, 0,
            -d, d, -d, -1, 0, 0, 0, 0,
            -d, -d, -d, -1, 0, 0, 0, 1,
            -d, -d, d, -1, 0, 0, 1, 1,
            -d, -d, -d, 0, -1, 0, 0, 1,
            d, -d, -d, 0, -1, 0, 1, 1,
            d, -d, d, 0, -1, 0, 1, 0,
            -d, -d, d, 0, -1, 0, 0, 0,
            -d, d, -d, 0, 0, -1, 1, 0,
            d, d, -d, 0, 0, -1, 0, 0,
            d, -d, -d, 0, 0, -1, 0, 1,
            -d, -d, -d, 0, 0, -1, 1, 1
        ];

        let indices = [
            0, 1, 2,
            2, 3, 0,
            4, 5, 6,
            6, 7, 4,
            8, 9, 10,
            10, 11, 8,
            12, 13, 14,
            14, 15, 12,
            16, 17, 18,
            18, 19, 16,
            20, 21, 22,
            22, 23, 20
        ];
        
        return new Mesh(vertices, indices);
    }

    buildPosOnlyMesh()
    {
        let d = this.#size / 2;
        
        let vertices = [
            d, d, d,
            -d, d, d,
            -d, -d, d,
            d, -d, d,
            d, d, d,
            d, -d, d,
            d, -d, -d,
            d, d, -d,
            d, d, d,
            d, d, -d,
            -d, d, -d,
            -d, d, d,
            -d, d, d,
            -d, d, -d,
            -d, -d, -d,
            -d, -d, d,
            -d, -d, -d,
            d, -d, -d,
            d, -d, d,
            -d, -d, d,
            -d, d, -d,
            d, d, -d,
            d, -d, -d,
            -d, -d, -d,
        ];

        let indices = [
            0, 1, 2,
            2, 3, 0,
            4, 5, 6,
            6, 7, 4,
            8, 9, 10,
            10, 11, 8,
            12, 13, 14,
            14, 15, 12,
            16, 17, 18,
            18, 19, 16,
            20, 21, 22,
            22, 23, 20
        ];
        
        return new Mesh(vertices, indices);
    }
}

// https://www.songho.ca/opengl/gl_sphere.html
class ShapeSphere
{
    constructor(radius, numSectors, numStacks)
    {
        this.#radius = radius;
        this.#numSectors = numSectors;
        this.#numStacks = numStacks;
    }

    #radius;
    #numSectors;
    #numStacks;

    buildMesh()
    {
        // build vertices
        let vertices = [];
        let sectorStep = 2 * Math.PI / this.#numSectors; 
        let stackStep = Math.PI / this.#numStacks;
        let lengthInv = 1.0 / this.#radius;

        for (let i = 0; i <= this.#numStacks; i++)
        {
            let stackAngle = Math.PI / 2 - i * stackStep;       // pi/2 --> -pi/2
            let rCosPhi = this.#radius * Math.cos(stackAngle);  // r * cos(phi)
            let z = this.#radius * Math.sin(stackAngle);        // r * sin(phi)

            // add sectorCount+1 vertices per stack
            for (let j = 0; j <= this.#numSectors; j++)
            {
                let sectorAngle = j * sectorStep;
                let x = rCosPhi * Math.cos(sectorAngle);
                let y = rCosPhi * Math.sin(sectorAngle);

                // vertex position
                vertices.push(x, y, z);

                // normal vector
                vertices.push(x * lengthInv, y * lengthInv, z * lengthInv);

                // tex coords
                let u = j / this.#numSectors;
                let v = i / this.#numStacks;
                vertices.push(u, v);
            }
        }

        // build indices
        let indices = [];
        for (let i = 0; i < this.#numStacks; i++)
        {
            let k1 = i * (this.#numSectors + 1);    // beginning of current stack
            let k2 = k1 + (this.#numSectors + 1);   // beginning of next stack

            for (let j = 0; j < this.#numSectors; j++)
            {
                // add 2 triangles per sector (besides the first and last stacks)
                let isFirstStack = i == 0;
                if (!isFirstStack)
                    indices.push(k1, k2, k1 + 1);

                let isLastStack = i == this.#numStacks - 1;
                if (!isLastStack)
                    indices.push(k1 + 1, k2, k2 + 1);

                // go to next sector
                k1++;
                k2++;
            }
        }

        return new Mesh(vertices, indices);
    }
}

// https://www.songho.ca/opengl/gl_cylinder.html
class ShapeCylinder
{
    constructor(baseRadius, topRadius, height, numSectors, numStacks)
    {
        this.#baseRadius = baseRadius;
        this.#topRadius = topRadius;
        this.#height = height;
        this.#numSectors = numSectors;
        this.#numStacks = numStacks;
    }

    #baseRadius;
    #topRadius;
    #height;
    #numSectors;
    #numStacks;

    buildMesh()
    {
        let vertices = [];
        let indices = [];
        let sectorStep = 2 * Math.PI / this.#numSectors;

        // calculate unit circle vertices
        let unitCircle = [];
        for (let i = 0; i <= this.#numSectors; i++)
        {
            let sectorAngle = i * sectorStep;
            unitCircle.push(Math.cos(sectorAngle), Math.sin(sectorAngle), 0);
        }

        // add side vertices
        for (let i = 0; i < this.#numStacks; i++)
        {
            let t = i / (this.#numStacks - 1);
            let h = -this.#height / 2.0 + t * this.#height;                 // -h/2, h/2
            let r = (1 - t) * this.#baseRadius + t * this.#topRadius;       // base radius, top radius
            let k = 0;

            for (let j = 0; j <= this.#numSectors; j++)
            {
                let ux = unitCircle[k];
                let uy = unitCircle[k + 1];
                let uz = unitCircle[k + 2];

                // vertex position
                vertices.push(ux * r, uy * r, h);

                // normal
                vertices.push(ux, uy, uz);

                // tex coords
                vertices.push(j / this.#numSectors, t);

                k += 3;
            }
        }

        // store center indices for later
        let baseCenterIndex = Math.floor(vertices.length / 8);
        let topCenterIndex = baseCenterIndex + this.#numSectors + 1;

        // add top and base vertices
        for (let i = 0; i < this.#numStacks; i++)
        {
            let t = i / (this.#numStacks - 1);
            let h = -this.#height / 2.0 + t * this.#height;                 // -h/2, h/2
            let r = (1 - t) * this.#baseRadius + t * this.#topRadius;       // base radius, top radius
            let k = 0;
            let nz = -1 + i * 2;

            if (i == 0 || i == this.#numStacks - 1) // center point
            {
                vertices.push(0, 0, h);     // vertex position
                vertices.push(0, 0, nz);    // normal
                vertices.push(0.5, 0.5);    // tex coords
            }

            for (let j = 0; j < this.#numSectors; j++)
            {
                let ux = unitCircle[k];
                let uy = unitCircle[k + 1];

                vertices.push(ux * r, uy * r, h);                   // vertex position
                vertices.push(0, 0, nz);                            // normal
                vertices.push(-ux * 0.5 + 0.5, -uy * 0.5 + 0.5);    // tex coords
                
                k += 3;
            }
        }

        // add indices
        let k1 = 0;
        let k2 = this.#numSectors + 1;

        for (let i =0; i < this.#numStacks; i++)
        {
            for (let j = 0; j < this.#numSectors; j++) // side indices
            {
                indices.push(k1, k1 + 1, k2);
                indices.push(k2, k1 + 1, k2 + 1);
                k1++;
                k2++;
            }
        }

        let k = baseCenterIndex + 1;
        for (let i = 0; i < this.#numSectors; i++) // base indices
        {
            if (i < this.#numSectors - 1)
            {
                indices.push(baseCenterIndex, k + 1, k);
            }
            else
            {
                indices.push(baseCenterIndex, baseCenterIndex + 1, k);
            }
            
            k++;
        }

        k = topCenterIndex + 1;
        for (let i = 0; i < this.#numSectors; i++) // top indices
        {
            if (i < this.#numSectors - 1)
            {
                indices.push(topCenterIndex, k, k + 1);
            }
            else
            {
                indices.push(topCenterIndex, k, topCenterIndex + 1);
            }
        }

        return new Mesh(vertices, indices);
    }
}

class ShapeJsonModel
{
    constructor(name)
    {
        this.#name = name;
    }

    #name;

    buildMesh()
    {
        return getJsonModel(this.#name);
    }
}