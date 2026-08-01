import fs from 'node:fs/promises';
import util from "util"
import  child_process  from 'node:child_process';
import uuid4 from 'uuid4';

const execPromisified=util.promisify(child_process.exec)
export const createProjectController = async (req, res) => {
    const projectId = uuid4();
    const projectsDirectory = new URL('../../projects/', import.meta.url);

    await fs.mkdir(new URL(`${projectId}/`, projectsDirectory), { recursive: true });

    //after this go to call the bun create vite command in the newly create projectfolder
    const response = await execPromisified("bun create vite@latest sandbox -- --template react",{
        cwd:`./projects/${projectId}`
    })


    return res.status(201).json({
        message:`Project created with id ${projectId}`,
        data:projectId
    });
};
