import { generatePlannerPlan, type PlannerProgressStage } from '@/lib/planner-engine';

type StreamEvent =
  | { type: 'stage'; stage: PlannerProgressStage; message: string }
  | { type: 'done'; ok: boolean; source: 'qwen' | 'fallback'; meals: Array<{ name: string; items: Array<{ name: string; amount?: number; unit?: string; note?: string }> }>; error?: string };

export async function POST(request: Request) {
  let planText = '';
  try {
    const body = await request.json();
    planText = typeof body?.planText === 'string' ? body.planText.trim() : '';
  } catch {
    planText = '';
  }

  if (planText.length < 2) {
    return new Response(JSON.stringify({ error: 'Geçersiz plan metni' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: StreamEvent) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };

      const result = await generatePlannerPlan({
        planText,
        onProgress: (stage, message) => send({ type: 'stage', stage, message }),
      });

      if (result.ok) {
        send({ type: 'done', ok: true, source: result.source, meals: result.meals });
      } else {
        send({ type: 'done', ok: false, source: result.source, meals: result.meals, error: result.error });
      }
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
