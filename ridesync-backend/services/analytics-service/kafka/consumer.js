const { Kafka } = require("kafkajs");
const { randomUUID } = require("crypto");
const analyticsService = require("../services/analytics.service");

const kafka = new Kafka({
    clientId: "ridesync-analytics",
    brokers: (process.env.KAFKA_BROKERS || "localhost:9092")
        .split(",")
        .map((broker) => broker.trim()),
    retry: {
        initialRetryTime: 300,
        retries: 8
    }
});

const consumer = kafka.consumer({
    groupId: "ridesync-analytics-group"
});

const startConsumer = async () => {
    await consumer.connect();

    await consumer.subscribe({
        topic: process.env.KAFKA_TOPIC || "ridesync.events",
        fromBeginning: false
    });

    console.log("Analytics Kafka Consumer connected");

    await consumer.run({
        eachMessage: async ({ topic, partition, message }) => {
            try {
                const event = JSON.parse(message.value.toString());

                if (!event.eventType) {
                    console.error("Invalid event: eventType missing");
                    return;
                }

                await analyticsService.saveEvent({
                    eventId: event.eventId || randomUUID(),
                    eventType: event.eventType,
                    entityId: event.entityId,
                    payload: event.payload || {},
                    occurredAt: event.occurredAt
                });

                console.log(
                    `Analytics event stored: ${event.eventType}`
                );
            } catch (error) {
                console.error(
                    `Failed to process Kafka message from ${topic}, partition ${partition}:`,
                    error.message
                );

                throw error;
            }
        }
    });
};

const stopConsumer = async () => {
    await consumer.disconnect();
};

module.exports = {
    startConsumer,
    stopConsumer
};