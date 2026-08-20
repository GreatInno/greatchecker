import { exportAiReport, exportPlagiarismReport } from "../src/lib/export-pdf";
import fs from "fs";
// stub save
const text = Array.from({length:14},(_,i)=>`This is sentence number ${i+1} in the sample document, and it furthermore demonstrates how the analysis engine studies each line of the submitted text carefully.`).join(" ");
const result:any = {aiScore:72,plagiarismScore:15,summary:"Sample summary of the document contents and structure.",wordCount:300,mocked:true,
 aiFlags:[{sentence:"This is sentence number 1 in the sample document, and it furthermore demonstrates how the analysis engine studies each line of the submitted text carefully.",confidence:"High",reason:"Formulaic AI phrasing and low burstiness across the paragraph."},{sentence:"This is sentence number 4 in the sample document, and it furthermore demonstrates how the analysis engine studies each line of the submitted text carefully.",confidence:"Medium",reason:"Hedging qualifiers typical of model output."}],
 plagiarismMatches:[{sentence:"This is sentence number 2 in the sample document, and it furthermore demonstrates how the analysis engine studies each line of the submitted text carefully.",source:"Wikipedia — Artificial intelligence",url:"https://en.wikipedia.org/wiki/Artificial_intelligence",similarity:88},{sentence:"This is sentence number 6 in the sample document, and it furthermore demonstrates how the analysis engine studies each line of the submitted text carefully.",source:"Internal repetition (duplicated passage in this document)",url:"",similarity:100}]};
const m:any = await import("jspdf"); const jsPDF = m.jsPDF ?? m.default?.jsPDF ?? m.default; console.log(typeof jsPDF, Object.keys(m));
Object.defineProperty((jsPDF as any).API,"save",{value:function(name:string){ console.log("save",name); fs.writeFileSync("/tmp/qa/"+name, Buffer.from(this.output("arraybuffer") as ArrayBuffer)); },writable:true,configurable:true});
await exportAiReport(result,"Sample Essay.docx",text);
await exportPlagiarismReport(result,"Sample Essay.docx",text);
console.log(fs.readdirSync("/tmp/qa"));
