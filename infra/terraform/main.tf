terraform {
  required_version = ">= 1.7.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.80"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

resource "aws_s3_bucket" "genx_media" {
  bucket = "${var.env}-genx-media-store"
}

resource "aws_s3_bucket_lifecycle_configuration" "story_expiry" {
  bucket = aws_s3_bucket.genx_media.id
  rule {
    id     = "expire-stories-48h"
    status = "Enabled"
    filter {
      prefix = "stories/"
    }
    expiration {
      days = 2
    }
  }
}

resource "aws_db_instance" "genx_postgres" {
  identifier        = "${var.env}-genx-pg"
  engine            = "postgres"
  engine_version    = "16.4"
  instance_class    = "db.t4g.medium"
  allocated_storage = 50
  multi_az          = var.env == "prod"
  skip_final_snapshot = var.env != "prod"
}
