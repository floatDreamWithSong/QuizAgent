import { UIMessageV1 } from "@/app/v1/types/api";
// 快捷保存函数
import { saveAs } from "file-saver";
// 文档生成器，以及文件流导出
import { Document, Packer, Paragraph } from 'docx';


export const exportDoc = (message: UIMessageV1) => {
  const questionArr = message.parts.filter((part) => part.type === "data-question").map((part) => part.data)
  // 此时的导入应该长这样↓

  // 初始化文档
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          new Paragraph(questionArr.map((question) => JSON.stringify(question)).join("\n")),
        ],
      },
    ],
  });

  //导出
  Packer.toBlob(doc).then(buffer => {
    // 文档名支持模板语法 `${}` ，但注意！！一定要加文件扩展名
    saveAs(buffer, '报告.docx');
  });

}