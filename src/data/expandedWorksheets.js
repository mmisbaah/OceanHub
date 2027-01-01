import {mathQuestions} from './worksheetMath.js';
import {scienceQuestions} from './worksheetScience.js';
import {readingWorksheet} from './worksheetReading.js';
import {languageQuestions} from './worksheetLanguage.js';

export const worksheetDifficulties=['Easy','Medium','Hard'];
const lengths=[5,8,10];
export const expandedWorksheets=Array.from({length:5},(_,i)=>i+1).flatMap(grade=>
  worksheetDifficulties.flatMap((difficulty,level)=>{
    const count=lengths[level],reading=readingWorksheet(grade,level);
    const scienceRecall=scienceQuestions(grade,level,'text').reverse().map((q,i)=>({...q,id:`q${i+1}`}));
    const sets=[
      ['number-lab','Mathematics','Number lab','Number answers',mathQuestions(grade,level,count,'numbers')],
      ['island-reasoning','Mathematics','Island problem solving','Word problems',mathQuestions(grade,level,count,'problems')],
      ['reading-voyage','English','Reading voyage','Reading comprehension',reading.questions,{passage:reading.passage}],
      ['language-lab','English','Language lab','Mixed English',languageQuestions(grade,level)],
      ['science-discovery','Science','Science discovery','Multiple choice',scienceQuestions(grade,level,'choice')],
      ['science-recall','Science','Science recall','Short answers',scienceRecall,{wordBank:scienceRecall.map(q=>q.answer).sort()}],
    ];
    return sets.map(([slug,subject,title,format,questions,extra={}])=>{
      const id=`online-g${grade}-${slug}-${difficulty.toLowerCase()}`;
      return {id,version:1,gradeLevel:grade,difficulty,subject,title,format,questions,estimatedMinutes:count+2,href:`/worksheets?sheet=${id}`,...extra};
    });
  })
);
