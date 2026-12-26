import type { IQueueConsumer } from '@app/contracts/queue-consumer-impl'
import { Registry } from '@kernel/di/registry.js'
import type { Constructor } from '@shared/types/constructor.js'
import type { SQSBatchItemFailure, SQSHandler } from 'aws-lambda'

export function lambdaSqsAdapter(
  ConsumerClass: Constructor<IQueueConsumer<Record<string, unknown>>>,
): SQSHandler {
  return async (event) => {
    const consumer = Registry.getInstance().resolve(ConsumerClass)
    const batchItemFailures: SQSBatchItemFailure[] = []

    await Promise.all(
      event.Records.map(async (record) => {
        try {
          const message = JSON.parse(record.body)
          await consumer.process(message)
        } catch (error) {
          console.error(
            `Failed to process message "${record.messageId}":`,
            error,
          )
          batchItemFailures.push({ itemIdentifier: record.messageId })
        }
      }),
    )

    // Only the failed messages go back to the queue. This requires
    // functionResponseType: ReportBatchItemFailures on the SQS event.
    return { batchItemFailures }
  }
}
