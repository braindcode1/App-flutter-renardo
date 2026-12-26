import fs from 'node:fs';
import validator from 'gltf-validator';
for(const file of process.argv.slice(2)){
 const report=await validator.validateBytes(new Uint8Array(fs.readFileSync(file)),{maxIssues:0});
 const counts={};for(const item of report.issues.messages)counts[item.code]=(counts[item.code]||0)+1;
 console.log(file,JSON.stringify({errors:report.issues.numErrors,warnings:report.issues.numWarnings,map:counts,first:report.issues.messages.filter(i=>i.severity===0).slice(0,3).map(i=>[i.code,i.message,i.pointer])}));
 if(report.issues.numErrors)process.exitCode=1;
}
