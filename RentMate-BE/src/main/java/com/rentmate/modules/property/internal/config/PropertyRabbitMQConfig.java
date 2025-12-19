package com.rentmate.modules.property.internal.config;

import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.config.SimpleRabbitListenerContainerFactory;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class PropertyRabbitMQConfig {

    public static final String EXCHANGE_NAME = "rentmate.property.exchange";
    public static final String QUEUE_PROPERTY_STATUS = "rentmate.property.status.queue";
    public static final String ROUTING_KEY_PROPERTY_STATUS = "rentmate.routing.property.status";

    @Bean
    public TopicExchange propertyExchange() {
        return new TopicExchange(EXCHANGE_NAME);
    }

    @Bean
    public Queue propertyStatusQueue() {
        return new Queue(QUEUE_PROPERTY_STATUS, true);
    }

    @Bean
    public Binding propertyStatusBinding(Queue propertyStatusQueue, TopicExchange propertyExchange) {
        return BindingBuilder.bind(propertyStatusQueue)
                .to(propertyExchange)
                .with(ROUTING_KEY_PROPERTY_STATUS);
    }

    @Bean
    public MessageConverter propertyMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }

    @Bean
    @Qualifier("propertyRabbitTemplate")
    public RabbitTemplate propertyRabbitTemplate(ConnectionFactory connectionFactory) {
        RabbitTemplate rabbitTemplate = new RabbitTemplate(connectionFactory);
        rabbitTemplate.setMessageConverter(propertyMessageConverter());
        return rabbitTemplate;
    }

    @Bean
    @Qualifier("propertyListenerContainerFactory")
    public SimpleRabbitListenerContainerFactory propertyListenerContainerFactory(ConnectionFactory connectionFactory) {
        SimpleRabbitListenerContainerFactory factory = new SimpleRabbitListenerContainerFactory();
        factory.setConnectionFactory(connectionFactory);
        factory.setMessageConverter(propertyMessageConverter());
        return factory;
    }
}

