import { Client } from '@notionhq/client';

export function createNotionClient() {
  const apiKey = process.env.NOTION_API_KEY;
  if (!apiKey) throw new Error('NOTION_API_KEY not set');
  return new Client({ auth: apiKey });
}

export async function fetchNotionDatabase(databaseId: string) {
  const notion = createNotionClient();
  const response = await notion.databases.query({ database_id: databaseId });
  return response.results;
}

export async function getNotionPageContent(pageId: string): Promise<string> {
  const notion = createNotionClient();
  const blocks = await notion.blocks.children.list({ block_id: pageId });

  let content = '';
  for (const block of blocks.results) {
    const b = block as any;
    const richText = (arr: any[]) => arr.map((t: any) => t.plain_text).join('');

    if (b.type === 'paragraph') {
      content += richText(b.paragraph.rich_text) + '\n';
    } else if (b.type === 'bulleted_list_item') {
      content += '- ' + richText(b.bulleted_list_item.rich_text) + '\n';
    } else if (b.type === 'numbered_list_item') {
      content += richText(b.numbered_list_item.rich_text) + '\n';
    } else if (b.type === 'heading_1') {
      content += '# ' + richText(b.heading_1.rich_text) + '\n';
    } else if (b.type === 'heading_2') {
      content += '## ' + richText(b.heading_2.rich_text) + '\n';
    } else if (b.type === 'heading_3') {
      content += '### ' + richText(b.heading_3.rich_text) + '\n';
    } else if (b.type === 'quote') {
      content += '> ' + richText(b.quote.rich_text) + '\n';
    }
  }

  return content.trim();
}

export function extractNoteInfo(page: any): { title: string; author: string } {
  const props = page.properties || {};

  let title = '제목 없음';
  for (const value of Object.values(props)) {
    const v = value as any;
    if (v.type === 'title' && v.title.length > 0) {
      title = v.title[0].plain_text;
      break;
    }
  }

  let author = '미상';
  const authorProp = props['저자'] || props['Author'] || props['author'];
  if (authorProp?.type === 'rich_text' && authorProp.rich_text.length > 0) {
    author = authorProp.rich_text[0].plain_text;
  }

  return { title, author };
}
