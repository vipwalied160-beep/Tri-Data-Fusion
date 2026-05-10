import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle, AlignmentType, HeadingLevel } from 'docx';
import { saveAs } from 'file-saver';

export const exportToWord = async (data: any[], fileName: string, title: string) => {
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          // Title
          new Paragraph({
            children: [
              new TextRun({
                text: title,
                bold: true,
                size: 36,
                color: '2563EB',
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 300 },
          }),
          
          // Subtitle with date
          new Paragraph({
            children: [
              new TextRun({
                text: `📅 تم إنشاؤه في: ${new Date().toLocaleString('ar-EG')}`,
                size: 22,
                color: '6B7280',
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
          }),
          
          // Separator line
          new Paragraph({
            children: [
              new TextRun({
                text: '━'.repeat(50),
                color: 'E5E7EB',
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
          }),
          
          // Data table
          createStyledTable(data),
          
          // Footer
          new Paragraph({
            children: [
              new TextRun({
                text: '\n\n📊 تم إنشاء هذا التقرير بواسطة الانصهار الثلاثي للبيانات',
                size: 18,
                italics: true,
                color: '9CA3AF',
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { before: 400 },
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `${fileName}_${Date.now()}.docx`);
};

const createStyledTable = (data: any[]) => {
  if (data.length === 0) {
    return new Paragraph({ 
      children: [
        new TextRun({ text: 'لا توجد بيانات متاحة', italics: true })
      ]
    });
  }

  const headers = Object.keys(data[0]);
  
  // Header row with styling
  const headerRow = new TableRow({
    children: headers.map(
      (header) =>
        new TableCell({
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: header,
                  bold: true,
                  size: 22,
                  color: 'FFFFFF',
                }),
              ],
              alignment: AlignmentType.CENTER,
            }),
          ],
          width: { size: 100 / headers.length, type: WidthType.PERCENTAGE },
          shading: { fill: '2563EB' },
          margins: { top: 100, bottom: 100, left: 100, right: 100 },
        })
    ),
  });

  // Data rows with alternating colors
  const dataRows = data.map(
    (item, index) =>
      new TableRow({
        children: headers.map(
          (header) =>
            new TableCell({
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: String(item[header] || '-'),
                      size: 20,
                    }),
                  ],
                  alignment: AlignmentType.RIGHT,
                }),
              ],
              shading: { fill: index % 2 === 0 ? 'F9FAFB' : 'FFFFFF' },
              margins: { top: 80, bottom: 80, left: 100, right: 100 },
            })
        ),
      })
  );

  return new Table({
    rows: [headerRow, ...dataRows],
    width: { size: 100, type: WidthType.PERCENTAGE },
  });
};

export const exportDetailedReport = async (
  sections: { title: string; content: string | any[] }[],
  fileName: string,
  mainTitle: string
) => {
  const children: any[] = [
    // Main title
    new Paragraph({
      children: [
        new TextRun({
          text: mainTitle,
          bold: true,
          size: 40,
          color: '1E40AF',
        }),
      ],
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
    }),
    
    new Paragraph({
      children: [
        new TextRun({
          text: `تاريخ التقرير: ${new Date().toLocaleString('ar-EG')}`,
          size: 20,
          color: '6B7280',
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 600 },
    }),
  ];

  // Add each section
  sections.forEach((section, index) => {
    // Section title
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: section.title,
            bold: true,
            size: 28,
            color: '1E40AF',
          }),
        ],
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 400, after: 200 },
      })
    );

    // Section content
    if (typeof section.content === 'string') {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: section.content,
              size: 22,
            }),
          ],
          spacing: { after: 300 },
        })
      );
    } else if (Array.isArray(section.content) && section.content.length > 0) {
      children.push(createStyledTable(section.content));
    }
  });

  const doc = new Document({
    sections: [{ children }],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `${fileName}_${Date.now()}.docx`);
};