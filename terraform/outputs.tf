output "route53_zone_id" {
  value = data.aws_route53_zone.root.zone_id
}

output "ecr_repo_url" {
  value = data.aws_ecr_repository.backend.repository_url
}

output "apigateway_id" {
  value = data.aws_apigatewayv2_api.main.id
}


