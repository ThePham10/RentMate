variable "aws_region" {
  type    = string
  default = "ap-southeast-1"
}

variable "root_domain" {
  type    = string
  default = "rentmate.online"
}

variable "acm_certificate_arn" {
  type        = string
  description = "Existing ACM certificate ARN"
}

variable "ecr_repository_name" {
  type = string
}

variable "beanstalk_env_name" {
  type = string
}

variable "apigateway_id" {
  type = string
}

variable "amplify_app_name" {
  type = string
}
