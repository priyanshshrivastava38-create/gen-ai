import { GoogleGenAI } from "@google/genai";
import { exec } from "child_process";
import os from "os";
import util from "util";
import readline from "readline-sync";

const platform=os.platform();
const execute=util.promisify(exec);
const ai = new GoogleGenAI({});
async function executeCommand({command}){
    try{
   const {stdout, stderr}= await execute(command);
   if(stderr){
        return `Error: ${stderr}`;
   }
   return `Success: ${stdout}`
    }catch(err){
        return `Error: ${err.message}`
} 
   
} 
 const commandExecuter={
    name:"executeCommand",
    description:"It takes any shell/terminal command and execute it. It will help us to create, update, delete and read files and folders.",
    parameters:{
        type:"object",
        properties:{
            command:{
                type:"string",
                description:"It is the terminal/shell command.Example : mkdir calculator, echo calculator/index.js etc."
            }
        },
        required:["command"]
    }

 }
 

 const History=[];

async function buildWebsite(question){
    const result = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents:History,
        config:{ 
            systemInstruction:`You are a web-site generator. Which will create the front-end part of the website using terminal/shell commands.You will give shell/terminal command one by one and our tool will execute it
            Give the command accorind to the Operating system we are using.
            My current operating system is ${platform}.
            Kindly use the best practices while writing commands, it should handle mutliple write also efficeintly.
            Your job 
            1:Analysis the user query
            2: Take the neccesary action after analysing the user query by giving proper command according to the user operating system.
            Step By step By guide

            1:First you have to create the project folder. Make a folder name 'calculator'.
            2:Give shell/terminal command to create the calculator/index.html file.
            3:Give shell/terminal command to create the calculator/style.css file.
            4:Give shell/terminal command to create the calculator/script.js file.
            5:Give shell/terminal command to write the code in the html file.
            6:Give shell/terminal command to write the code in the css file.
            7:Give shell/terminal command to write the code in the js file.
            8:Fix the error if they are present in any step by writing, update or deleting.
            Make sure to give only one command at a time.
            `,

        tools:[
            {
                functionDecalration:[commandExecuter]
            }
        ]},
    });
}

if(result.functionCalls && result.functionCalls.lenght>0){
    const functionCall=result.functionCalls[0];
    const {name, args} = functionCall;
    const toolresponse =await executeCommand(args);
    const functionResponse={
        name: functionCall.name,
        response:{
            result: toolresponse,
        },
        };
        History.push({
            role:"model",
            parts:[{
                functionCall:functionCall,
        },
],

 });
 History.push({
    role:"user",
    parts:[{
        functionResponse:functionResponse,
    },
],
    });
    History.push({role:"model", parts:[{text:functionResponse}]});
}else{
    console.log(result.text);
    History.push({role:"model", parts:[{text:result.text}]});
}


 while(true){
    const question=readlineSync.question("Ask me anaything: ");
    if (question=='exit'){
        break;
    }

    History.push({role:"user", 
        parts:[{text:question}]

    });
    buildWebsite(question);
 }
