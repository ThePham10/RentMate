package com.rentmate.modules.lease.internal.config;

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
public class LeaseRabbitMQConfig {

    public static final String EXCHANGE_NAME = "rentmate.lease.exchange";
    public static final String QUEUE_LEASE_STATUS = "rentmate.lease.status.queue";
    public static final String ROUTING_KEY_LEASE_STATUS = "rentmate.routing.lease.status";

    @Bean
    public TopicExchange leaseExchange() {
        return new TopicExchange(EXCHANGE_NAME);
    }

    @Bean
    public Queue leaseStatusQueue() {
        return new Queue(QUEUE_LEASE_STATUS, true);
    }

    @Bean
    public Binding leaseStatusBinding(Queue leaseStatusQueue, TopicExchange leaseExchange) {
        return BindingBuilder.bind(leaseStatusQueue)
                .to(leaseExchange)
                .with(ROUTING_KEY_LEASE_STATUS);
    }

    @Bean
    public MessageConverter leaseMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }

    @Bean
    @Qualifier("leaseRabbitTemplate")
    public RabbitTemplate leaseRabbitTemplate(ConnectionFactory connectionFactory) {
        RabbitTemplate rabbitTemplate = new RabbitTemplate(connectionFactory);
        rabbitTemplate.setMessageConverter(leaseMessageConverter());
        return rabbitTemplate;
    }

    @Bean
    @Qualifier("leaseListenerContainerFactory")
    public SimpleRabbitListenerContainerFactory leaseListenerContainerFactory(ConnectionFactory connectionFactory) {
        SimpleRabbitListenerContainerFactory factory = new SimpleRabbitListenerContainerFactory();
        factory.setConnectionFactory(connectionFactory);
        factory.setMessageConverter(leaseMessageConverter());
        return factory;
    }
}

