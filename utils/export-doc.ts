import { UIMessageV1 } from "@/app/v1/types/api";
import { Question, questionForms } from "@/app/v1/types/question";
// 快捷保存函数
import { saveAs } from "file-saver";
// 文档生成器，以及文件流导出
import { 
  Document, 
  Packer, 
  Paragraph, 
  TextRun, 
  AlignmentType, 
  HeadingLevel
} from 'docx';


export const exportDoc = (message: UIMessageV1) => {
  const questionArr = message.parts
    .filter((part) => part.type === "data-question")
    .map((part) => part.data) as Question[];

  // 题型中文映射
  const questionTypeNames = {
    'single-choice': '一、单项选择题',
    'multiple-choice': '二、多项选择题', 
    'judgment': '三、判断题',
    'fill-in-the-blank': '四、填空题',
    'short-answer': '五、简答题',
  };

  // 按题型分组
  const questionsByType = questionForms.reduce((acc, form) => {
    acc[form] = questionArr.filter(q => q.form === form);
    return acc;
  }, {} as Record<string, Question[]>);

  // 每组内按难度排序（基于描述长度和答案复杂度）
  const sortByDifficulty = (questions: Question[]) => {
    return questions.sort((a, b) => {
      const difficultyA = a.description.length + (Array.isArray(a.answer) ? a.answer.length : 1);
      const difficultyB = b.description.length + (Array.isArray(b.answer) ? b.answer.length : 1);
      return difficultyA - difficultyB;
    });
  };

  // 生成题目部分
  const questionParagraphs: Paragraph[] = [];
  let globalQuestionNumber = 1;

  questionForms.forEach(form => {
    const questions = questionsByType[form];
    if (questions.length === 0) return;

    // 添加题型标题
    questionParagraphs.push(
      new Paragraph({
        text: questionTypeNames[form as keyof typeof questionTypeNames],
        heading: HeadingLevel.HEADING_1,
        alignment: AlignmentType.LEFT,
        spacing: { before: 400, after: 200 }
      })
    );

    // 添加该题型下的所有题目
    const sortedQuestions = sortByDifficulty(questions);
    sortedQuestions.forEach(question => {
      // 题目编号和题干
      questionParagraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `${globalQuestionNumber}. `,
              bold: true,
              size: 24
            }),
            new TextRun({
              text: question.description,
              size: 24
            })
          ],
          spacing: { before: 200, after: 100 }
        })
      );

      // 选择题选项
      if ('options' in question && question.options) {
        question.options.forEach(option => {
          questionParagraphs.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: `${option.label}. `,
                  bold: true,
                  size: 24
                }),
                new TextRun({
                  text: option.content,
                  size: 24
                })
              ],
              indent: { left: 720 }, // 缩进
              spacing: { after: 50 }
            })
          );
        });
      }

      globalQuestionNumber++;
    });
  });

  // 生成答案解析部分
  const answerParagraphs: Paragraph[] = [];
  
  // 添加答案解析标题
  answerParagraphs.push(
    new Paragraph({
      text: "参考答案与解析",
      heading: HeadingLevel.HEADING_1,
      alignment: AlignmentType.CENTER,
      spacing: { before: 600, after: 300 }
    })
  );

  // 重新编号并添加答案解析
  globalQuestionNumber = 1;
  questionForms.forEach(form => {
    const questions = questionsByType[form];
    if (questions.length === 0) return;

    const sortedQuestions = sortByDifficulty(questions);
    sortedQuestions.forEach(question => {
      let answerText = "";
      
      if (question.form === 'judgment') {
        answerText = question.answer ? "正确" : "错误";
      } else if (Array.isArray(question.answer)) {
        answerText = question.answer.join("、");
      } else {
        answerText = question.answer.toString();
      }

      answerParagraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `${globalQuestionNumber}. `,
              bold: true,
              size: 24
            }),
            new TextRun({
              text: `答案：${answerText}`,
              bold: true,
              size: 24
            }),
            new TextRun({
              text: `\n解析：${question.analysis}`,
              size: 24
            })
          ],
          spacing: { before: 200, after: 200 }
        })
      );

      globalQuestionNumber++;
    });
  });

  // 创建文档
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          // 题目部分
          ...questionParagraphs,
          // 答案解析部分
          ...answerParagraphs
        ],
      },
    ],
  });

  // 导出
  Packer.toBlob(doc).then(buffer => {
    saveAs(buffer, '试卷.docx');
  });
}